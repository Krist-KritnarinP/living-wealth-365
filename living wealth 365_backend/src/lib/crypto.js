import crypto from 'crypto';

const PREFIX = 'enc:v1:';

function getEncryptionKey() {
  const configuredKey = process.env.ENCRYPTION_KEY || process.env.JWT_SECRET;
  if (!configuredKey && process.env.NODE_ENV === 'production') {
    throw new Error('[Security Error] ENCRYPTION_KEY or JWT_SECRET is required in production');
  }
  const envKey = configuredKey || 'lw365-default-secret-dev-key-32b!';
  if (typeof envKey === 'string' && envKey.length === 64 && /^[0-9a-fA-F]+$/.test(envKey)) {
    return Buffer.from(envKey, 'hex');
  }
  return crypto.createHash('sha256').update(String(envKey)).digest();
}

/**
 * เข้ารหัสข้อความด้วย AES-256-GCM
 * @param {string|null|undefined} text 
 * @returns {string|null|undefined}
 */
export function encrypt(text) {
  if (text === null || text === undefined || text === '') return text;
  const str = String(text);
  if (str.startsWith(PREFIX)) return str;

  try {
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(12); // 96-bit IV recommended for GCM
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    
    let encrypted = cipher.update(str, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag();

    return `${PREFIX}${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  } catch (err) {
    console.error('[Encryption Error]:', err.message);
    return str;
  }
}

/**
 * ถอดรหัสข้อความ AES-256-GCM (รองรับ backwards compatibility กับข้อมูลเดิมที่ยังไม่ได้เข้ารหัส)
 * @param {string|null|undefined} text 
 * @returns {string|null|undefined}
 */
export function decrypt(text) {
  if (text === null || text === undefined || text === '') return text;
  const str = String(text);
  if (!str.startsWith(PREFIX)) return str; // ข้อมูลเดิมที่ไม่ได้เข้ารหัส คืนค่าตามเดิม

  try {
    const payload = str.slice(PREFIX.length);
    const parts = payload.split(':');
    if (parts.length !== 3) return str;

    const [ivHex, authTagHex, cipherHex] = parts;
    const key = getEncryptionKey();
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');

    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(cipherHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    console.warn('[Decryption Warning]: ไม่สามารถถอดรหัสข้อมูลได้ (อาจเป็นข้อมูลที่ถูกแก้ไขหรือ Key ไม่ตรงกัน):', err.message);
    return str;
  }
}

/**
 * Helper เข้ารหัสเฉพาะฟิลด์ที่กำหนดใน Object
 */
export function encryptFields(obj, fields = []) {
  if (!obj || typeof obj !== 'object') return obj;
  const clone = { ...obj };
  for (const field of fields) {
    if (clone[field] !== undefined && clone[field] !== null) {
      clone[field] = encrypt(clone[field]);
    }
  }
  return clone;
}

/**
 * Helper ถอดรหัสเฉพาะฟิลด์ที่กำหนดใน Object
 */
export function decryptFields(obj, fields = []) {
  if (!obj || typeof obj !== 'object') return obj;
  const clone = { ...obj };
  for (const field of fields) {
    if (clone[field] !== undefined && clone[field] !== null) {
      clone[field] = decrypt(clone[field]);
    }
  }
  return clone;
}
