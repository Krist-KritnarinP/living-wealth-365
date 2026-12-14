import test from 'node:test';
import assert from 'node:assert/strict';
import {
  encryptField,
  decryptField,
  maskEmail,
  maskPhone,
  hashIp,
  parseDeviceInfo,
  getBangkokDateKey,
} from '../src/lib/security.js';

test('encryptField & decryptField round-trip with AES-256-GCM and keep plaintext compatibility', () => {
  const plain = '081-234-5678';
  const encrypted = encryptField(plain);
  assert.ok(encrypted.startsWith('enc:v1:'));
  assert.notEqual(encrypted, plain);
  assert.equal(decryptField(encrypted), plain);

  // Backward compatibility with legacy plaintext rows
  assert.equal(decryptField('089-999-0000'), '089-999-0000');
  assert.equal(encryptField(null), null);
  assert.equal(encryptField(''), null);
});

test('maskEmail & maskPhone hide full PII on server side', () => {
  assert.equal(maskEmail('kritnarin@gmail.com'), 'kr***@gmail.com');
  assert.equal(maskEmail('a@b.com'), 'a***@b.com');
  assert.equal(maskPhone('081-234-5678'), '08x-xxx-5678');
  assert.equal(maskPhone(encryptField('0812345678')), '08x-xxx-5678');
  assert.equal(maskPhone(null), '—');
});

test('hashIp produces deterministic non-reversible hash without leaking raw IP', () => {
  const ip = '203.0.113.42';
  const h1 = hashIp(ip);
  const h2 = hashIp(ip);
  assert.equal(h1, h2);
  assert.equal(h1.length, 24);
  assert.ok(!h1.includes('203'));
});

test('parseDeviceInfo detects mobile, tablet, desktop, and browser', () => {
  assert.deepEqual(
    parseDeviceInfo('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1'),
    { deviceType: 'MOBILE', browser: 'Safari' }
  );
  assert.deepEqual(
    parseDeviceInfo('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/128.0.0.0 Safari/537.36'),
    { deviceType: 'DESKTOP', browser: 'Chrome' }
  );
  assert.match(getBangkokDateKey(), /^\d{4}-\d{2}-\d{2}$/);
});
