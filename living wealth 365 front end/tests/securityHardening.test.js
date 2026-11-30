import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { encrypt, decrypt, encryptFields, decryptFields } from '../../living wealth 365_backend/src/lib/crypto.js';

describe('Security Hardening & PII Protection Standards', () => {
  it('encrypts sensitive customer fields using AES-256-GCM with enc:v1 prefix', () => {
    const rawPhone = '0812345678';
    const rawNotes = 'ลูกค้าต้องการวงเงินประกันสุขภาพ 5 ล้านบาท';

    const encryptedPhone = encrypt(rawPhone);
    const encryptedNotes = encrypt(rawNotes);

    assert.notEqual(encryptedPhone, rawPhone);
    assert.ok(encryptedPhone.startsWith('enc:v1:'));
    assert.ok(encryptedNotes.startsWith('enc:v1:'));

    // Roundtrip decryption
    assert.equal(decrypt(encryptedPhone), rawPhone);
    assert.equal(decrypt(encryptedNotes), rawNotes);
  });

  it('safely handles legacy unencrypted plaintext records for backwards compatibility', () => {
    const legacyPlainPhone = '0899999999';
    const legacyNotes = 'บันทึกเดิมก่อนเปิดใช้งานการเข้ารหัส';

    assert.equal(decrypt(legacyPlainPhone), legacyPlainPhone);
    assert.equal(decrypt(legacyNotes), legacyNotes);
    assert.equal(decrypt(''), '');
    assert.equal(decrypt(null), null);
    assert.equal(decrypt(undefined), undefined);
  });

  it('encryptFields and decryptFields selectively protect customer PII objects', () => {
    const submission = {
      id: 'sub-123',
      name: 'คุณสมชาย',
      phone: '0812345678',
      lineId: 'somchai_line',
      notes: 'ติดต่อช่วงบ่าย',
      monthlyExpense: 35000,
      consentAccepted: true,
    };

    const protectedSubmission = encryptFields(submission, ['phone', 'lineId', 'notes']);
    assert.equal(protectedSubmission.name, 'คุณสมชาย');
    assert.equal(protectedSubmission.monthlyExpense, 35000);
    assert.ok(protectedSubmission.phone.startsWith('enc:v1:'));
    assert.ok(protectedSubmission.lineId.startsWith('enc:v1:'));
    assert.ok(protectedSubmission.notes.startsWith('enc:v1:'));

    const decryptedSubmission = decryptFields(protectedSubmission, ['phone', 'lineId', 'notes']);
    assert.deepEqual(decryptedSubmission, submission);
  });

  it('validates safe media URLs and rejects javascript: or untrusted schemes', () => {
    const isValidMediaUrl = (url) => {
      if (!url) return true;
      return /^(https?:\/\/|\/)/i.test(url.trim());
    };

    assert.equal(isValidMediaUrl('https://pub-r2.dev/sample.jpg'), true);
    assert.equal(isValidMediaUrl('http://localhost:5001/uploads/test.jpg'), true);
    assert.equal(isValidMediaUrl('/uploads/ep3-irregular-expenses.jpg'), true);
    assert.equal(isValidMediaUrl('javascript:alert(1)'), false);
    assert.equal(isValidMediaUrl('data:text/html,<script>'), false);
    assert.equal(isValidMediaUrl('vbscript:msgbox(1)'), false);
  });
});
