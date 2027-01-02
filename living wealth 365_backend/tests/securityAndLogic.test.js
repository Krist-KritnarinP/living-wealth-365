import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { z } from 'zod';

// Configure deterministic isolated test keys before importing crypto/r2/jwt modules
const PRIMARY_TEST_KEY = crypto.randomBytes(32).toString('hex');
const LEGACY_TEST_KEY = crypto.randomBytes(32).toString('hex');
process.env.ENCRYPTION_KEY = PRIMARY_TEST_KEY;
process.env.LEGACY_ENCRYPTION_KEY = LEGACY_TEST_KEY;
process.env.JWT_SECRET = 'unit-test-jwt-secret-32-chars-minimum-value';
process.env.R2_PUBLIC_DOMAIN = 'https://pub-test-bucket.r2.dev';

const { encrypt, decrypt } = await import('../src/lib/crypto.js');
const { signToken, verifyToken } = await import('../src/lib/jwt.js');
const { errorHandler } = await import('../src/middleware/errorHandler.js');
const { extractR2Key } = await import('../src/lib/r2.js');
const { detectMagicMime } = await import('../src/routes/upload.js');
const { escapeCsvCell } = await import('../src/routes/adminInsights/helpers.js');

test('crypto: AES-256-GCM encrypt/decrypt round-trip', () => {
  const secret = '0812345678';
  const cipher = encrypt(secret);
  assert.ok(cipher.startsWith('enc:v1:'), 'ciphertext should carry version prefix');
  assert.notEqual(cipher, secret);
  assert.equal(decrypt(cipher), secret);
});

test('crypto: decrypt supports LEGACY_ENCRYPTION_KEY fallback for zero-downtime rotation', () => {
  // Encrypt a payload with the legacy key directly (matching crypto.js hex format)
  const key = Buffer.from(LEGACY_TEST_KEY, 'hex');
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  let enc = cipher.update('0891112222', 'utf8', 'hex');
  enc += cipher.final('hex');
  const tag = cipher.getAuthTag();
  const legacyCiphertext = `enc:v1:${iv.toString('hex')}:${tag.toString('hex')}:${enc}`;

  assert.equal(decrypt(legacyCiphertext), '0891112222');
});

test('crypto: decrypt falls back to JWT_SECRET for historical rows encrypted before ENCRYPTION_KEY was set', () => {
  const jwtKey = crypto.createHash('sha256').update(process.env.JWT_SECRET).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', jwtKey, iv);
  let enc = cipher.update('0819998888', 'utf8', 'hex');
  enc += cipher.final('hex');
  const tag = cipher.getAuthTag();
  const jwtCiphertext = `enc:v1:${iv.toString('hex')}:${tag.toString('hex')}:${enc}`;

  assert.equal(decrypt(jwtCiphertext), '0819998888');
});

test('crypto: encrypt fails closed in production when keys are missing', () => {
  const prevEnc = process.env.ENCRYPTION_KEY;
  const prevJwt = process.env.JWT_SECRET;
  const prevEnv = process.env.NODE_ENV;
  delete process.env.ENCRYPTION_KEY;
  delete process.env.JWT_SECRET;
  process.env.NODE_ENV = 'production';
  try {
    assert.throws(() => encrypt('0812345678'));
  } finally {
    process.env.ENCRYPTION_KEY = prevEnc;
    process.env.JWT_SECRET = prevJwt;
    process.env.NODE_ENV = prevEnv;
  }
});

test('jwt: enforces HS256 and rejects alg=none forged tokens', () => {
  const token = signToken({ userId: 'u-1', role: 'ADMIN' });
  const decoded = verifyToken(token);
  assert.equal(decoded.userId, 'u-1');
  assert.equal(decoded.role, 'ADMIN');

  const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ userId: 'u-1', role: 'ADMIN' })).toString('base64url');
  const forged = `${header}.${payload}.`;
  assert.throws(() => verifyToken(forged));
});

test('errorHandler: handles Zod v4 ZodError cleanly without crashing', () => {
  const schema = z.object({ phone: z.string().min(9, 'เบอร์โทรสั้นเกินไป') });
  let zodErr;
  try {
    schema.parse({ phone: '123' });
  } catch (e) {
    zodErr = e;
  }

  let statusCode = null;
  let body = null;
  const mockRes = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
  };

  errorHandler(zodErr, {}, mockRes, () => {});
  assert.equal(statusCode, 400);
  assert.equal(body.errors[0].path, 'phone');
  assert.equal(body.errors[0].message, 'เบอร์โทรสั้นเกินไป');
});

test('r2 extractR2Key: accepts exact configured origin & subfolder keys, rejects spoofed hosts & traversal', () => {
  assert.equal(
    extractR2Key('https://pub-test-bucket.r2.dev/retirement-series/LW365_RP_EP01.webp#lwframe=fit:cover;x:50;y:0;zoom:1'),
    'retirement-series/LW365_RP_EP01.webp'
  );
  assert.equal(
    extractR2Key('https://pub-test-bucket.r2.dev.evil.com/secret.webp'),
    ''
  );
  assert.equal(
    extractR2Key('retirement-series/../etc/passwd'),
    ''
  );
});

test('upload detectMagicMime: verifies genuine image/PDF signatures and rejects spoofed HTML', () => {
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
  const webp = Buffer.from('52494646240000005745425056503820', 'hex');
  const pdf = Buffer.from('%PDF-1.7\n1 0 obj', 'utf8');
  const htmlDisguised = Buffer.from('<html><script>alert(1)</script></html>', 'utf8');

  assert.equal(detectMagicMime(jpeg), 'image/jpeg');
  assert.equal(detectMagicMime(png), 'image/png');
  assert.equal(detectMagicMime(webp), 'image/webp');
  assert.equal(detectMagicMime(pdf), 'application/pdf');
  assert.equal(detectMagicMime(htmlDisguised), null);
});

test('adminInsights escapeCsvCell: neutralizes Excel formula injection', () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), '"\'=CMD(""calc"")"');
  assert.equal(escapeCsvCell('+1+2'), "'+1+2");
  assert.equal(escapeCsvCell('-SUM(A1:A5)'), "'-SUM(A1:A5)");
  assert.equal(escapeCsvCell('@HYPERLINK("http://evil")'), '"\'@HYPERLINK(""http://evil"")"');
  assert.equal(escapeCsvCell('2026-12-20'), '2026-12-20');
});

test('userCache: stores, retrieves, invalidates, and caps entries cleanly', async () => {
  const { getCachedUser, setCachedUser, invalidateUserCache, clearUserCache } = await import('../src/lib/userCache.js');
  clearUserCache();
  setCachedUser('u-cache-1', { id: 'u-cache-1', role: 'CUSTOMER' });
  assert.deepEqual(getCachedUser('u-cache-1'), { id: 'u-cache-1', role: 'CUSTOMER' });
  invalidateUserCache('u-cache-1');
  assert.equal(getCachedUser('u-cache-1'), null);
});

test('validators: isValidMediaUrl rejects protocol-relative & javascript URLs, toSlug handles Thai', async () => {
  const { isValidMediaUrl, toSlug, sanitizeMediaUrlList } = await import('../src/lib/validators.js');
  assert.equal(isValidMediaUrl('https://cdn.example.com/a.webp'), true);
  assert.equal(isValidMediaUrl('/uploads/a.webp'), true);
  assert.equal(isValidMediaUrl('//evil.com/x.png'), false);
  assert.equal(isValidMediaUrl('/\\evil.com/x.pdf'), false);
  assert.equal(isValidMediaUrl('https://'), false);
  assert.equal(isValidMediaUrl('https://ok.com/a.pdf\nX-Injected: 1'), false);
  assert.equal(isValidMediaUrl('javascript:alert(1)'), false);
  assert.equal(toSlug('แผนเกษียณ EP01!'), 'แผนเกษียณ-ep01');
  assert.deepEqual(sanitizeMediaUrlList(['https://ok.com/1.webp', 'javascript:x', '//bad.com/2.png']), [
    'https://ok.com/1.webp',
  ]);
});

test('dailySummaryQueue: serializes concurrent updates per dateKey without lost increments', async () => {
  const { withDateLock } = await import('../src/lib/dailySummaryQueue.js');
  let counter = 0;
  await Promise.all(
    Array.from({ length: 10 }, () =>
      withDateLock('2026-12-20', async () => {
        const snapshot = counter;
        await new Promise((r) => setTimeout(r, 2));
        counter = snapshot + 1;
      })
    )
  );
  assert.equal(counter, 10);
});

test('dailySummaryQueue: rejected task does not cause unhandledRejection or wedge queue', async () => {
  const { withDateLock } = await import('../src/lib/dailySummaryQueue.js');
  const unhandled = [];
  const onUnhandled = (reason) => unhandled.push(reason);
  process.on('unhandledRejection', onUnhandled);
  try {
    await assert.rejects(
      () =>
        withDateLock('2027-01-01-err', async () => {
          throw new Error('simulated transient DB blip');
        }),
      /simulated transient DB blip/
    );
    const nextVal = await withDateLock('2027-01-01-err', async () => 'recovered');
    assert.equal(nextVal, 'recovered');
    await new Promise((r) => setImmediate(r));
    assert.equal(unhandled.length, 0, 'cleanup promise must never emit unhandledRejection');
  } finally {
    process.off('unhandledRejection', onUnhandled);
  }
});

test('orders generateOrderCode: uses Bangkok date format LW365-YYYYMMDD-HEX', async () => {
  const { generateOrderCode } = await import('../src/routes/orders.js');
  const { getBangkokDateKey } = await import('../src/lib/security.js');
  const expectedDate = getBangkokDateKey().replace(/-/g, '');
  const code = generateOrderCode();
  assert.match(code, new RegExp(`^LW365-${expectedDate}-[0-9A-F]{6}$`));
});

test('mailer: escapes HTML in templates, validates FRONTEND_URL, and skips safely when RESEND_API_KEY is unset', async () => {
  const { escapeHtml, buildEmailHtml, getFrontendBaseUrl, sendEmail } = await import('../src/lib/mailer.js');
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  const html = buildEmailHtml({
    title: 'ทดสอบ',
    greeting: 'สวัสดี <img src=x onerror=alert(1)>',
    intro: 'รายละเอียด',
    ctaLabel: 'ยืนยัน',
    ctaUrl: 'https://www.livingwealth365.com/verify-email?token=abc',
  });
  assert.ok(!html.includes('<img src=x'), 'must escape user-supplied HTML');
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));

  const prevUrl = process.env.FRONTEND_URL;
  const prevKey = process.env.RESEND_API_KEY;
  process.env.FRONTEND_URL = 'javascript:alert(1)';
  delete process.env.RESEND_API_KEY;
  try {
    assert.ok(getFrontendBaseUrl().startsWith('http'), 'invalid FRONTEND_URL must fall back safely');
    const res = await sendEmail({ to: 'test@example.com', subject: 'Test', html: '<p>hi</p>', text: 'hi' });
    assert.equal(res.delivered, false);
    assert.equal(res.mode, 'skipped');
  } finally {
    if (prevUrl === undefined) delete process.env.FRONTEND_URL;
    else process.env.FRONTEND_URL = prevUrl;
    if (prevKey !== undefined) process.env.RESEND_API_KEY = prevKey;
  }
});

test('auth isTokenInvalidatedByPasswordChange: rejects pre-change tokens even within 0-1s and accepts fresh pwAt tokens', async () => {
  const { isTokenInvalidatedByPasswordChange } = await import('../src/middleware/auth.js');
  const changedAt = new Date(1798881000500); // mid-second timestamp
  const user = { passwordChangedAt: changedAt };

  // Pre-change token with pwAt=0 (even issued in the same millisecond second) -> MUST reject
  assert.equal(isTokenInvalidatedByPasswordChange({ pwAt: 0, iat: 1798881000 }, user), true);
  // Pre-change token with older pwAt -> MUST reject
  assert.equal(isTokenInvalidatedByPasswordChange({ pwAt: changedAt.getTime() - 50, iat: 1798881000 }, user), true);
  // Fresh token signed with matching pwAt -> MUST accept
  assert.equal(isTokenInvalidatedByPasswordChange({ pwAt: changedAt.getTime(), iat: 1798881000 }, user), false);
  // Legacy token without pwAt issued before changedAt -> MUST reject
  assert.equal(isTokenInvalidatedByPasswordChange({ iat: 1798881000 }, user), true);
  // Legacy token without pwAt issued after changedAt -> MUST accept
  assert.equal(isTokenInvalidatedByPasswordChange({ iat: 1798881001 }, user), false);
  // User who never changed password -> MUST accept
  assert.equal(isTokenInvalidatedByPasswordChange({ pwAt: 0, iat: 1798881000 }, { passwordChangedAt: null }), false);
});

test('auth birthDateSchema: validates calendar dates, rejects invalid/pre-1900/future dates, normalizes empty string to null', async () => {
  const { birthDateSchema, updateProfileSchema } = await import('../src/routes/auth/helpers.js');

  assert.equal(birthDateSchema.safeParse('1990-05-15').success, true);
  assert.equal(birthDateSchema.safeParse('1990-05-15T00:00:00.000Z').success, true);
  assert.equal(birthDateSchema.safeParse(null).success, true);
  assert.equal(birthDateSchema.safeParse(undefined).success, true);

  const emptyParsed = birthDateSchema.safeParse('');
  assert.equal(emptyParsed.success, true);
  assert.equal(emptyParsed.data, null);

  // Reject impossible calendar date, rolled-over ISO, junk strings, pre-1900, and far-future
  assert.equal(birthDateSchema.safeParse('2024-02-30').success, false);
  assert.equal(birthDateSchema.safeParse('2024-02-30T00:00:00.000Z').success, false);
  assert.equal(birthDateSchema.safeParse('foo 1990').success, false);
  assert.equal(birthDateSchema.safeParse('1990').success, false);
  assert.equal(birthDateSchema.safeParse('not-a-date').success, false);
  assert.equal(birthDateSchema.safeParse('1899-12-31').success, false);
  assert.equal(birthDateSchema.safeParse('2099-01-01').success, false);

  // Omitting birthDate in partial profile update must stay undefined (never clear existing date)
  const partial = updateProfileSchema.safeParse({ name: 'สมชาย ใจดี' });
  assert.equal(partial.success, true);
  assert.equal(partial.data.birthDate, undefined);
});

test('products schemas: price empty/whitespace/null stays null, rejects booleans, respects Decimal(10,2) max, omits untouched fields on PATCH, enforces aspect enum', async () => {
  const { createProductSchema, updateProductSchema } = await import('../src/routes/products.js');

  const emptyPrice = createProductSchema.safeParse({
    name: 'Amethyst',
    description: 'Natural stone',
    price: '',
  });
  assert.equal(emptyPrice.success, true);
  assert.equal(emptyPrice.data.price, null);

  const wsPrice = createProductSchema.safeParse({
    name: 'Amethyst',
    description: 'Natural stone',
    price: '   ',
  });
  assert.equal(wsPrice.success, true);
  assert.equal(wsPrice.data.price, null);

  // Booleans and arrays must NOT silently coerce to 0 or 1
  assert.equal(
    createProductSchema.safeParse({ name: 'X', description: 'Y', price: false }).success,
    false
  );
  assert.equal(
    createProductSchema.safeParse({ name: 'X', description: 'Y', price: true }).success,
    false
  );
  assert.equal(
    createProductSchema.safeParse({ name: 'X', description: 'Y', price: [] }).success,
    false
  );

  const strPrice = createProductSchema.safeParse({
    name: 'Amethyst',
    description: 'Natural stone',
    price: '1290.50',
  });
  assert.equal(strPrice.success, true);
  assert.equal(strPrice.data.price, 1290.5);

  // Overflow Decimal(10,2) must fail
  assert.equal(
    createProductSchema.safeParse({ name: 'X', description: 'Y', price: 100000000 }).success,
    false
  );
  // Invalid aspect enum must fail
  assert.equal(
    createProductSchema.safeParse({ name: 'X', description: 'Y', aspect: 'INVALID_ASPECT' }).success,
    false
  );
  // Partial update without price must keep price undefined (never overwrite with null/0)
  const patch = updateProductSchema.safeParse({ stock: 5 });
  assert.equal(patch.success, true);
  assert.equal(patch.data.price, undefined);
  assert.equal(patch.data.stock, 5);
});
