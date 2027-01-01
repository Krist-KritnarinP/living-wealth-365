import { verifyToken } from '../lib/jwt.js';
import { prisma } from '../lib/prisma.js';
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME, decryptField } from '../lib/security.js';
import { getCachedUser, setCachedUser } from '../lib/userCache.js';

const AUTH_USER_SELECT = {
  id: true,
  username: true,
  email: true,
  name: true,
  phone: true,
  birthDate: true,
  role: true,
  isSuspended: true,
  deletedAt: true,
  analyticsConsent: true,
  consentVersion: true,
  lastLoginAt: true,
  loginCount: true,
};

async function loadActiveUser(userId) {
  const cached = getCachedUser(userId);
  if (cached) return cached;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: AUTH_USER_SELECT,
  });

  if (user && !user.deletedAt && !user.isSuspended) {
    const hydrated = { ...user, phone: decryptField(user.phone) };
    setCachedUser(userId, hydrated);
    return hydrated;
  }
  return user;
}

function extractToken(req) {
  // 1. ลำดับแรก: HttpOnly Secure Cookie (ปลอดภัยจาก XSS 100%)
  if (req.cookies && req.cookies[ACCESS_COOKIE_NAME]) {
    return req.cookies[ACCESS_COOKIE_NAME];
  }
  // 2. Fallback: Authorization Bearer Header (รองรับ Safari ITP / API Client)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  return null;
}

/**
 * Middleware สำหรับตรวจสอบ JWT Token ของผู้ใช้ที่ล็อกอิน (รองรับทั้ง HttpOnly Cookie และ Bearer)
 */
export async function authenticateUser(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      if (req.cookies?.[REFRESH_COOKIE_NAME]) {
        return res.status(401).json({
          error: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง',
          code: 'TOKEN_EXPIRED',
        });
      }
      return res.status(401).json({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' });
    }

    const decoded = verifyToken(token);
    const user = await loadActiveUser(decoded.id);

    if (!user || user.deletedAt) {
      return res.status(401).json({ error: 'ไม่พบบัญชีผู้ใช้งานในระบบ' });
    }

    if (user.isSuspended) {
      return res.status(403).json({ error: 'บัญชีนี้ถูกระงับการใช้งานชั่วคราว กรุณาติดต่อทีมงาน Living Wealth 365' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง', code: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ error: 'Token ไม่ถูกต้องหรือหมดอายุ' });
  }
}

/**
 * Middleware ตรวจสอบสิทธิ์ Admin
 */
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'ปฏิเสธการเข้าถึง: สำหรับผู้ดูแลระบบเท่านั้น' });
  }
  next();
}

/**
 * Middleware Optional User สำหรับ endpoint ที่เปิดให้ Guest ใช้ได้ แต่ถ้าล็อกอินจะดึงข้อมูลมาด้วย
 */
export async function optionalUser(req, res, next) {
  try {
    const token = extractToken(req);
    if (token) {
      const decoded = verifyToken(token);
      const user = await loadActiveUser(decoded.id);
      if (user && !user.isSuspended && !user.deletedAt) {
        req.user = user;
      }
    }
  } catch {
    // ไม่บล็อกหาก token ผิดพลาด เพราะเป็น optional
  }
  next();
}
