import jwt from 'jsonwebtoken';

// ตรวจสอบ JWT Secret ให้มีความยาวอย่างน้อย 10 ตัวอักษรตามมาตรฐานความปลอดภัย
const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('[Security Error] JWT_SECRET is required in production environment');
    }
    return 'livingwealth365_dev_only_secret_key';
  }
  if (secret.length < 10) {
    console.warn('[Security Warning] JWT_SECRET ควรมีความยาวอย่างน้อย 10 ตัวอักษรเพื่อความปลอดภัย');
  }
  return secret;
};

const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

/**
 * สร้าง JWT Access Token สำหรับผู้ใช้งาน (อายุสั้น 1 ชม. คู่กับ Rotating Refresh Token 7 วัน)
 * @param {object} payload ข้อมูลที่จะบันทึกใน Token (เช่น { id, username, role })
 * @param {string} [expiresIn] กำหนดอายุ token เองได้
 * @returns {string} Signed JWT Token
 */
export function signToken(payload, expiresIn = EXPIRES_IN) {
  return jwt.sign(payload, getJwtSecret(), { algorithm: 'HS256', expiresIn });
}

/**
 * ตรวจสอบและถอดรหัส JWT Token
 * @param {string} token JWT Token
 * @returns {object} Decoded payload
 */
export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
}
