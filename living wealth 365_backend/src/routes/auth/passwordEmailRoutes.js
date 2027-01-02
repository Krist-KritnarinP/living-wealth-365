import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { authenticateUser } from '../../middleware/auth.js';
import {
  passwordResetLimiter,
  emailVerifyLimiter,
  emailTokenConfirmLimiter,
} from '../../middleware/rateLimiter.js';
import {
  generateOpaqueToken,
  hashToken,
  clearAuthCookies,
} from '../../lib/security.js';
import { invalidateUserCache } from '../../lib/userCache.js';
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendPasswordChangedNotice,
} from '../../lib/mailer.js';
import {
  recordAuthEvent,
  issueSessionTokens,
  serializeSelfUser,
} from './helpers.js';

export const passwordEmailRouter = Router();

const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 ชั่วโมง
const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 นาที
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 วินาทีต่อผู้ใช้

// Synchronous in-process cooldown guard preventing parallel multi-tab bursts from firing duplicate emails
const emailCooldownMap = new Map();
const MAX_COOLDOWN_ENTRIES = 500;

function tryClaimEmailCooldown(userId, type, nowMs) {
  const key = `${userId}:${type}`;
  const prev = emailCooldownMap.get(key);
  if (prev && nowMs - prev < RESEND_COOLDOWN_MS) {
    return { allowed: false, waitSec: Math.max(1, Math.ceil((prev + RESEND_COOLDOWN_MS - nowMs) / 1000)) };
  }
  if (emailCooldownMap.size >= MAX_COOLDOWN_ENTRIES) {
    for (const [k, ts] of emailCooldownMap) {
      if (nowMs - ts >= RESEND_COOLDOWN_MS) emailCooldownMap.delete(k);
    }
    if (emailCooldownMap.size >= MAX_COOLDOWN_ENTRIES) {
      emailCooldownMap.delete(emailCooldownMap.keys().next().value);
    }
  }
  emailCooldownMap.set(key, nowMs);
  return { allowed: true, waitSec: 0 };
}

function releaseEmailCooldown(userId, type) {
  emailCooldownMap.delete(`${userId}:${type}`);
}

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'กรุณากรอกรหัสผ่านปัจจุบัน').max(128),
  newPassword: z
    .string()
    .min(8, 'รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 8 ตัวอักษรตามมาตรฐานความปลอดภัย')
    .max(128, 'รหัสผ่านใหม่ยาวเกินกำหนด'),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('รูปแบบอีเมลไม่ถูกต้อง').max(120),
});

const resetPasswordSchema = z.object({
  token: z
    .string()
    .trim()
    .regex(/^[a-f0-9]{64}$/i, 'ลิงก์ตั้งรหัสผ่านใหม่ไม่ถูกต้องหรือหมดอายุแล้ว'),
  newPassword: z
    .string()
    .min(8, 'รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 8 ตัวอักษรตามมาตรฐานความปลอดภัย')
    .max(128, 'รหัสผ่านใหม่ยาวเกินกำหนด'),
});

const verifyEmailSchema = z.object({
  token: z
    .string()
    .trim()
    .regex(/^[a-f0-9]{64}$/i, 'ลิงก์ยืนยันอีเมลไม่ถูกต้องหรือหมดอายุแล้ว'),
});

/**
 * สร้าง Token ยืนยันอีเมลแบบ One-Time (เก็บเฉพาะ SHA-256 hash) และส่งอีเมล
 */
export async function issueVerificationEmail(user, { enforceCooldown = false } = {}) {
  const now = new Date();
  const nowMs = now.getTime();
  if (enforceCooldown) {
    const memGuard = tryClaimEmailCooldown(user.id, 'VERIFY_EMAIL', nowMs);
    if (!memGuard.allowed) {
      return { cooldown: true, waitSec: memGuard.waitSec };
    }
    const recent = await prisma.emailToken.findFirst({
      where: {
        userId: user.id,
        type: 'VERIFY_EMAIL',
        createdAt: { gt: new Date(nowMs - RESEND_COOLDOWN_MS) },
      },
      orderBy: { createdAt: 'desc' },
      select: { id: true, createdAt: true },
    });
    if (recent) {
      const waitSec = Math.max(1, Math.ceil((recent.createdAt.getTime() + RESEND_COOLDOWN_MS - nowMs) / 1000));
      return { cooldown: true, waitSec };
    }
  } else {
    emailCooldownMap.set(`${user.id}:VERIFY_EMAIL`, nowMs);
  }

  const rawToken = generateOpaqueToken();
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(nowMs + VERIFY_TOKEN_TTL_MS);

  await prisma.$transaction([
    prisma.emailToken.updateMany({
      where: { userId: user.id, type: 'VERIFY_EMAIL', usedAt: null },
      data: { usedAt: now },
    }),
    prisma.emailToken.create({
      data: {
        tokenHash,
        type: 'VERIFY_EMAIL',
        userId: user.id,
        expiresAt,
      },
    }),
  ]);

  const mailResult = await sendVerificationEmail({
    to: user.email,
    name: user.name,
    rawToken,
  });

  if (!mailResult.delivered && mailResult.mode === 'error') {
    releaseEmailCooldown(user.id, 'VERIFY_EMAIL');
  }

  return { cooldown: false, delivered: mailResult.delivered, mode: mailResult.mode };
}

/**
 * 1. POST /api/auth/change-password
 * สมาชิก/แอดมินที่ล็อกอินอยู่เปลี่ยนรหัสผ่านเอง (ยกเลิกเซสชันเครื่องอื่นทั้งหมด + ออกเซสชันใหม่ให้เครื่องปัจจุบัน)
 */
passwordEmailRouter.post('/change-password', authenticateUser, passwordResetLimiter, async (req, res) => {
  try {
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลรหัสผ่านไม่ถูกต้อง' });
    }

    const { currentPassword, newPassword } = parsed.data;
    if (currentPassword === newPassword) {
      return res.status(400).json({ error: 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านปัจจุบัน' });
    }

    const fullUser = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!fullUser || fullUser.deletedAt || fullUser.isSuspended) {
      return res.status(401).json({ error: 'ไม่พบบัญชีผู้ใช้งานในระบบ' });
    }

    const isMatch = await bcrypt.compare(currentPassword, fullUser.password);
    if (!isMatch) {
      await recordAuthEvent(req, {
        userId: fullUser.id,
        identifier: fullUser.email,
        eventType: 'PASSWORD_CHANGE_FAILED',
      });
      return res.status(401).json({ error: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const changedAt = new Date();

    const [updatedUser] = await prisma.$transaction([
      prisma.user.update({
        where: { id: fullUser.id },
        data: {
          password: hashedPassword,
          passwordChangedAt: changedAt,
          failedLoginCount: 0,
          lockedUntil: null,
        },
      }),
      prisma.refreshToken.updateMany({
        where: { userId: fullUser.id, revokedAt: null },
        data: { revokedAt: changedAt },
      }),
    ]);

    invalidateUserCache(fullUser.id);
    const { accessToken } = await issueSessionTokens(res, updatedUser);

    recordAuthEvent(req, {
      userId: fullUser.id,
      identifier: fullUser.email,
      eventType: 'PASSWORD_CHANGED',
    }).catch(() => {});

    sendPasswordChangedNotice({ to: fullUser.email, name: fullUser.name }).catch(() => {});

    return res.json({
      message: 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว และออกจากระบบบนอุปกรณ์อื่นทั้งหมดแล้ว',
      token: accessToken,
      user: serializeSelfUser(updatedUser),
    });
  } catch (error) {
    console.error('[Change Password Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถเปลี่ยนรหัสผ่านได้ กรุณาลองใหม่อีกครั้ง' });
  }
});

/**
 * 2. POST /api/auth/forgot-password
 * ขอลิงก์ตั้งรหัสผ่านใหม่ (ตอบข้อความกลางๆ เสมอเพื่อป้องกัน Email Enumeration)
 */
const GENERIC_FORGOT_MSG =
  'หากอีเมลนี้ลงทะเบียนไว้ในระบบ เราได้ส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปแล้ว กรุณาตรวจสอบกล่องจดหมาย (รวมถึงโฟลเดอร์สแปม)';

passwordEmailRouter.post('/forgot-password', passwordResetLimiter, async (req, res) => {
  try {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'กรุณากรอกอีเมลให้ถูกต้อง' });
    }

    const normalizedEmail = parsed.data.email.toLowerCase();
    const user = await prisma.user.findFirst({
      where: { email: normalizedEmail, deletedAt: null, isSuspended: false },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      return res.json({ message: GENERIC_FORGOT_MSG });
    }

    const now = new Date();
    const memGuard = tryClaimEmailCooldown(user.id, 'RESET_PASSWORD', now.getTime());
    if (!memGuard.allowed) {
      return res.json({ message: GENERIC_FORGOT_MSG });
    }
    const recent = await prisma.emailToken.findFirst({
      where: {
        userId: user.id,
        type: 'RESET_PASSWORD',
        createdAt: { gt: new Date(now.getTime() - RESEND_COOLDOWN_MS) },
      },
      select: { id: true },
    });
    if (recent) {
      // Silent cooldown — still return identical generic response
      return res.json({ message: GENERIC_FORGOT_MSG });
    }

    const rawToken = generateOpaqueToken();
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(now.getTime() + RESET_TOKEN_TTL_MS);

    await prisma.$transaction([
      prisma.emailToken.updateMany({
        where: { userId: user.id, type: 'RESET_PASSWORD', usedAt: null },
        data: { usedAt: now },
      }),
      prisma.emailToken.create({
        data: {
          tokenHash,
          type: 'RESET_PASSWORD',
          userId: user.id,
          expiresAt,
        },
      }),
    ]);

    // Fire-and-forget to prevent timing side-channel email enumeration & Resend latency stalls
    recordAuthEvent(req, {
      userId: user.id,
      identifier: user.email,
      eventType: 'PASSWORD_RESET_REQUESTED',
    }).catch(() => {});
    sendPasswordResetEmail({ to: user.email, name: user.name, rawToken }).catch(() => {});

    return res.json({ message: GENERIC_FORGOT_MSG });
  } catch (error) {
    console.error('[Forgot Password Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถดำเนินการได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง' });
  }
});

/**
 * 3. POST /api/auth/reset-password
 * ตั้งรหัสผ่านใหม่ด้วย One-Time Token (Atomic claim ป้องกันการใช้ซ้ำ + ยกเลิกเซสชันเก่าทั้งหมด)
 */
passwordEmailRouter.post('/reset-password', passwordResetLimiter, async (req, res) => {
  try {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลไม่ถูกต้อง' });
    }

    const { token, newPassword } = parsed.data;
    const tokenHash = hashToken(token);
    const now = new Date();

    const record = await prisma.emailToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !record ||
      record.type !== 'RESET_PASSWORD' ||
      record.usedAt ||
      record.expiresAt <= now ||
      !record.user ||
      record.user.deletedAt ||
      record.user.isSuspended
    ) {
      return res.status(400).json({
        error: 'ลิงก์ตั้งรหัสผ่านใหม่ไม่ถูกต้องหรือหมดอายุแล้ว กรุณาขอลิงก์ใหม่อีกครั้ง',
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const changedAt = new Date();

    await prisma.$transaction(async (tx) => {
      const claimed = await tx.emailToken.updateMany({
        where: { id: record.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (claimed.count === 0) {
        throw Object.assign(
          new Error('ลิงก์ตั้งรหัสผ่านใหม่นี้ถูกใช้งานแล้ว กรุณาขอลิงก์ใหม่อีกครั้ง'),
          { statusCode: 400 }
        );
      }

      await tx.emailToken.updateMany({
        where: { userId: record.userId, type: 'RESET_PASSWORD', usedAt: null },
        data: { usedAt: now },
      });

      await tx.user.update({
        where: { id: record.userId },
        data: {
          password: hashedPassword,
          passwordChangedAt: changedAt,
          failedLoginCount: 0,
          lockedUntil: null,
          // Reset link proved mailbox ownership
          ...(record.user.emailVerifiedAt ? {} : { emailVerifiedAt: now }),
        },
      });

      await tx.refreshToken.updateMany({
        where: { userId: record.userId, revokedAt: null },
        data: { revokedAt: now },
      });
    });

    invalidateUserCache(record.userId);
    clearAuthCookies(res);

    recordAuthEvent(req, {
      userId: record.userId,
      identifier: record.user.email,
      eventType: 'PASSWORD_RESET_COMPLETED',
    }).catch(() => {});

    sendPasswordChangedNotice({ to: record.user.email, name: record.user.name }).catch(() => {});

    return res.json({
      message: 'ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่',
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    console.error('[Reset Password Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถตั้งรหัสผ่านใหม่ได้ กรุณาลองใหม่อีกครั้ง' });
  }
});

/**
 * 4. POST /api/auth/send-verification
 * ส่งลิงก์ยืนยันอีเมลอีกครั้ง (Soft Verify — ติด Cooldown 60 วิ + Rate-Limit)
 */
passwordEmailRouter.post('/send-verification', authenticateUser, emailVerifyLimiter, async (req, res) => {
  try {
    if (req.user.emailVerifiedAt) {
      return res.json({
        alreadyVerified: true,
        message: 'อีเมลของคุณได้รับการยืนยันเรียบร้อยแล้ว',
      });
    }

    const result = await issueVerificationEmail(req.user, { enforceCooldown: true });
    if (result.cooldown) {
      return res.status(429).json({
        error: `กรุณารออีก ${result.waitSec} วินาทีก่อนส่งอีเมลยืนยันอีกครั้ง`,
      });
    }

    if (!result.delivered && (result.mode === 'error' || process.env.NODE_ENV === 'production')) {
      return res.status(503).json({
        error: 'ระบบส่งอีเมลขัดข้องชั่วคราว กรุณาลองใหม่อีกครั้งในภายหลัง',
      });
    }

    return res.json({
      message: 'ส่งลิงก์ยืนยันไปที่อีเมลของคุณเรียบร้อยแล้ว กรุณาตรวจสอบกล่องจดหมาย (รวมถึงโฟลเดอร์สแปม)',
      delivered: result.delivered,
    });
  } catch (error) {
    console.error('[Send Verification Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถส่งอีเมลยืนยันได้ กรุณาลองใหม่อีกครั้ง' });
  }
});

/**
 * 5. POST /api/auth/verify-email
 * ยืนยันอีเมลด้วย One-Time Token (Atomic claim ป้องกันการใช้ซ้ำ)
 */
passwordEmailRouter.post('/verify-email', emailTokenConfirmLimiter, async (req, res) => {
  try {
    const parsed = verifyEmailSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ลิงก์ยืนยันอีเมลไม่ถูกต้อง' });
    }

    const tokenHash = hashToken(parsed.data.token);
    const now = new Date();

    const record = await prisma.emailToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !record ||
      record.type !== 'VERIFY_EMAIL' ||
      record.usedAt ||
      record.expiresAt <= now ||
      !record.user ||
      record.user.deletedAt ||
      record.user.isSuspended
    ) {
      return res.status(400).json({
        error: 'ลิงก์ยืนยันอีเมลไม่ถูกต้องหรือหมดอายุแล้ว กรุณาขอลิงก์ใหม่จากหน้าบัญชีของคุณ',
      });
    }

    await prisma.$transaction(async (tx) => {
      const claimed = await tx.emailToken.updateMany({
        where: { id: record.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (claimed.count === 0) {
        throw Object.assign(
          new Error('ลิงก์ยืนยันอีเมลนี้ถูกใช้งานแล้ว'),
          { statusCode: 400 }
        );
      }

      await tx.emailToken.updateMany({
        where: { userId: record.userId, type: 'VERIFY_EMAIL', usedAt: null },
        data: { usedAt: now },
      });

      await tx.user.update({
        where: { id: record.userId },
        data: { emailVerifiedAt: record.user.emailVerifiedAt || now },
      });
    });

    invalidateUserCache(record.userId);
    recordAuthEvent(req, {
      userId: record.userId,
      identifier: record.user.email,
      eventType: 'EMAIL_VERIFIED',
    }).catch(() => {});

    return res.json({
      message: 'ยืนยันอีเมลเรียบร้อยแล้ว ขอบคุณที่ร่วมเป็นสมาชิก Living Wealth 365',
      emailVerifiedAt: record.user.emailVerifiedAt || now,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    console.error('[Verify Email Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถยืนยันอีเมลได้ กรุณาลองใหม่อีกครั้ง' });
  }
});
