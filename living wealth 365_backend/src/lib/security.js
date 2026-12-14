import crypto from 'crypto';
import { encrypt, decrypt } from './crypto.js';

// ==========================================
// 🔐 Security & Privacy Utilities (PDPA + AES-256-GCM)
// Reuse single AES-256-GCM implementation from ./crypto.js
// ==========================================

export function encryptField(plaintext) {
  if (plaintext === null || plaintext === undefined) return null;
  const str = String(plaintext).trim();
  if (!str) return null;
  return encrypt(str);
}

export function decryptField(value) {
  if (value === null || value === undefined) return null;
  return decrypt(value);
}

/**
 * ปิดบังอีเมลฝั่ง Server (เช่น k***@gmail.com)
 */
export function maskEmail(email) {
  if (!email || typeof email !== 'string') return '—';
  const [local, domain] = email.split('@');
  if (!domain) return '***';
  const visible = local.length <= 2 ? local.charAt(0) : local.slice(0, 2);
  return `${visible}***@${domain}`;
}

/**
 * ปิดบังเบอร์โทรศัพท์ฝั่ง Server (เช่น 08x-xxx-1234)
 */
export function maskPhone(phone) {
  const plain = decryptField(phone);
  if (!plain) return '—';
  const digits = plain.replace(/\D/g, '');
  if (digits.length < 4) return '***';
  const prefix = digits.slice(0, 2);
  const suffix = digits.slice(-4);
  return `${prefix}x-xxx-${suffix}`;
}

/**
 * คืนวันที่ตามเวลาไทย YYYY-MM-DD (Asia/Bangkok)
 */
export function getBangkokDateKey(date = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

/**
 * แฮช IP Address ด้วย Daily Rotating Salt (ไม่เก็บ IP จริงลง DB)
 */
export function hashIp(rawIp) {
  if (!rawIp) return 'unknown';
  const salt = process.env.IP_HASH_SECRET || process.env.JWT_SECRET || 'lw365_dev_ip_salt';
  const dayKey = getBangkokDateKey();
  return crypto
    .createHash('sha256')
    .update(`${rawIp}:${dayKey}:${salt}`)
    .digest('hex')
    .slice(0, 24);
}

/**
 * แฮช Refresh Token ด้วย SHA-256 (ไม่เก็บ Token ดิบใน DB)
 */
export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

/**
 * สร้าง Random Token ปลอดภัยสูง (32 bytes hex)
 */
export function generateOpaqueToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * แยกประเภทอุปกรณ์และเบราว์เซอร์แบบเบา (ไม่ทำ Browser Fingerprinting)
 */
export function parseDeviceInfo(userAgent = '') {
  const ua = String(userAgent || '');
  const lower = ua.toLowerCase();

  let deviceType = 'DESKTOP';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    deviceType = 'TABLET';
  } else if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(lower)) {
    deviceType = 'MOBILE';
  }

  let browser = 'Other';
  if (lower.includes('line/')) browser = 'LINE';
  else if (lower.includes('edg/')) browser = 'Edge';
  else if (lower.includes('opr/') || lower.includes('opera')) browser = 'Opera';
  else if (lower.includes('chrome/') && !lower.includes('edg/')) browser = 'Chrome';
  else if (lower.includes('firefox/')) browser = 'Firefox';
  else if (lower.includes('safari/') && !lower.includes('chrome/')) browser = 'Safari';

  return { deviceType, browser };
}

/**
 * ดึง IP ของผู้ร้องขออย่างปลอดภัย (รองรับ Reverse Proxy Render/Cloudflare)
 */
export function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || '';
}

// ==========================================
// 🍪 HttpOnly Secure Cookie Helpers
// ==========================================
export const ACCESS_COOKIE_NAME = 'lw365_access';
export const REFRESH_COOKIE_NAME = 'lw365_refresh';

function baseCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  };
}

export function setAuthCookies(res, accessToken, refreshToken) {
  const opts = baseCookieOptions();
  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...opts,
    maxAge: 60 * 60 * 1000, // 1 ชั่วโมง (Access Token)
  });
  if (refreshToken) {
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
      ...opts,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 วัน (Rotating Refresh Token)
    });
  }
}

export function clearAuthCookies(res) {
  const opts = baseCookieOptions();
  res.clearCookie(ACCESS_COOKIE_NAME, opts);
  res.clearCookie(REFRESH_COOKIE_NAME, opts);
}

// ==========================================
// 🧹 Auto-Retention Cleanup (PDPA & Supabase Free <10MB/yr)
// ==========================================
let lastPruneTime = 0;
const PRUNE_INTERVAL_MS = 6 * 60 * 60 * 1000; // รันอย่างมาก 1 ครั้งทุก 6 ชม.

export async function maybePruneExpiredData(prisma) {
  const now = Date.now();
  if (now - lastPruneTime < PRUNE_INTERVAL_MS) return;
  lastPruneTime = now;

  try {
    const authCutoff = new Date(now - 90 * 24 * 60 * 60 * 1000); // 90 วัน (พ.ร.บ. คอมฯ)
    const visitCutoff = new Date(now - 60 * 24 * 60 * 60 * 1000); // 60 วัน (PDPA Minimization)
    const tokenCutoff = new Date(now);

    await Promise.allSettled([
      prisma.authEventLog.deleteMany({ where: { createdAt: { lt: authCutoff } } }),
      prisma.memberVisitLog.deleteMany({ where: { visitedAt: { lt: visitCutoff } } }),
      prisma.refreshToken.deleteMany({
        where: {
          OR: [{ expiresAt: { lt: tokenCutoff } }, { revokedAt: { not: null } }],
        },
      }),
    ]);
  } catch (err) {
    console.warn('[Auto-Retention Notice]:', err.message);
  }
}
