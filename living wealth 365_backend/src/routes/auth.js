import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { optionalUser } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import {
  encryptField,
  hashToken,
  getBangkokDateKey,
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
  maybePruneExpiredData,
} from '../lib/security.js';
import { invalidateUserCache } from '../lib/userCache.js';
import {
  MAX_FAILED_ATTEMPTS,
  LOCKOUT_MINUTES,
  registerSchema,
  recordAuthEvent,
  issueSessionTokens,
  serializeSelfUser,
} from './auth/helpers.js';
import { profilePdpaRouter } from './auth/profilePdpaRoutes.js';
import { passwordEmailRouter, issueVerificationEmail } from './auth/passwordEmailRoutes.js';

export const authRouter = Router();

/**
 * 1. POST /api/auth/register
 */
authRouter.post('/register', authLimiter, async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลการสมัครไม่ถูกต้อง' });
    }

    const { username, name, email, phone, birthDate, password, analyticsConsent } = parsed.data;
    const normalizedUsername = username.trim().toLowerCase();
    const normalizedEmail = email.trim().toLowerCase();

    const existingUsername = await prisma.user.findUnique({ where: { username: normalizedUsername } });
    if (existingUsername) {
      return res.status(409).json({ error: 'Username นี้ถูกใช้งานแล้ว กรุณาเลือกชื่ออื่น' });
    }

    const existingEmail = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existingEmail) {
      return res.status(409).json({ error: 'อีเมลนี้ถูกใช้งานแล้ว กรุณาใช้อีเมลอื่น หรือเข้าสู่ระบบ' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const now = new Date();

    const newUser = await prisma.user.create({
      data: {
        username: normalizedUsername,
        name: name.trim(),
        email: normalizedEmail,
        phone: phone ? encryptField(phone.trim()) : null,
        birthDate: birthDate ? new Date(birthDate) : null,
        password: hashedPassword,
        role: 'CUSTOMER',
        lastLoginAt: now,
        lastActiveAt: now,
        loginCount: 1,
        analyticsConsent: Boolean(analyticsConsent),
        consentUpdatedAt: analyticsConsent !== undefined ? now : null,
      },
    });

    await Promise.allSettled([
      recordAuthEvent(req, { userId: newUser.id, identifier: normalizedEmail, eventType: 'REGISTER' }),
      prisma.dailyAnalyticsSummary.upsert({
        where: { date: getBangkokDateKey(now) },
        create: { date: getBangkokDateKey(now), newRegistrations: 1 },
        update: { newRegistrations: { increment: 1 } },
      }),
      maybePruneExpiredData(prisma),
    ]);

    // Fire-and-forget Soft Verify email so email latency/outage never blocks registration
    issueVerificationEmail(newUser, { enforceCooldown: false }).catch((err) => {
      console.warn('[Register Verify Email Notice]:', err?.message || err);
    });

    const { accessToken } = await issueSessionTokens(res, newUser);

    return res.status(201).json({
      message: 'สมัครสมาชิกสำเร็จ ยินดีต้อนรับสู่ Living Wealth 365',
      token: accessToken,
      user: serializeSelfUser(newUser),
    });
  } catch (error) {
    console.error('[Register Error]:', error);
    return res.status(500).json({ error: 'เกิดข้อผิดพลาดในการสมัครสมาชิก กรุณาลองใหม่อีกครั้ง' });
  }
});

/**
 * 2. POST /api/auth/login
 */
authRouter.post('/login', authLimiter, async (req, res) => {
  try {
    const { identifier, email, username, password } = req.body ?? {};
    const rawId = identifier ?? email ?? username ?? '';
    const loginKey = typeof rawId === 'string' ? rawId.trim().toLowerCase() : '';

    if (!loginKey || loginKey.length > 200 || typeof password !== 'string' || !password || password.length > 128) {
      return res.status(400).json({ error: 'กรุณากรอก Username/อีเมล และรหัสผ่านให้ถูกต้อง' });
    }

    const user = await prisma.user.findFirst({
      where: {
        deletedAt: null,
        OR: [{ email: loginKey }, { username: loginKey }],
      },
    });

    if (!user) {
      await recordAuthEvent(req, { identifier: loginKey, eventType: 'LOGIN_FAILED' });
      return res.status(401).json({ error: 'Username/อีเมล หรือรหัสผ่านไม่ถูกต้อง' });
    }

    if (user.isSuspended) {
      await recordAuthEvent(req, { userId: user.id, identifier: loginKey, eventType: 'SUSPENDED_ATTEMPT' });
      return res.status(403).json({
        error: 'บัญชีนี้ถูกระงับการใช้งานชั่วคราว กรุณาติดต่อทีมงาน Living Wealth 365',
      });
    }

    const now = new Date();
    if (user.lockedUntil && user.lockedUntil > now) {
      const remainingMins = Math.max(1, Math.ceil((user.lockedUntil.getTime() - now.getTime()) / 60000));
      await recordAuthEvent(req, { userId: user.id, identifier: loginKey, eventType: 'LOCKOUT' });
      return res.status(429).json({
        error: `บัญชีถูกล็อกชั่วคราวเนื่องจากกรอกรหัสผ่านผิดหลายครั้ง กรุณารออีกประมาณ ${remainingMins} นาที`,
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      const bumped = await prisma.user.update({
        where: { id: user.id },
        data: { failedLoginCount: { increment: 1 } },
        select: { failedLoginCount: true },
      });
      const shouldLock = bumped.failedLoginCount >= MAX_FAILED_ATTEMPTS;

      if (shouldLock) {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            failedLoginCount: 0,
            lockedUntil: new Date(now.getTime() + LOCKOUT_MINUTES * 60 * 1000),
          },
        });
      }

      await recordAuthEvent(req, {
        userId: user.id,
        identifier: loginKey,
        eventType: shouldLock ? 'LOCKOUT' : 'LOGIN_FAILED',
      });

      if (shouldLock) {
        return res.status(429).json({
          error: `กรอกรหัสผ่านผิดครบ ${MAX_FAILED_ATTEMPTS} ครั้ง ระบบล็อกบัญชีชั่วคราว ${LOCKOUT_MINUTES} นาทีเพื่อความปลอดภัย`,
        });
      }
      return res.status(401).json({ error: 'Username/อีเมล หรือรหัสผ่านไม่ถูกต้อง' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: 0,
        lockedUntil: null,
        lastLoginAt: now,
        lastActiveAt: now,
        loginCount: { increment: 1 },
      },
    });

    invalidateUserCache(user.id);
    await Promise.allSettled([
      recordAuthEvent(req, { userId: user.id, identifier: user.email, eventType: 'LOGIN_SUCCESS' }),
      maybePruneExpiredData(prisma),
    ]);

    const { accessToken } = await issueSessionTokens(res, updatedUser);

    return res.json({
      message: 'เข้าสู่ระบบสำเร็จ',
      token: accessToken,
      user: serializeSelfUser(updatedUser),
    });
  } catch (error) {
    console.error('[Login Error]:', error);
    return res.status(500).json({ error: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ กรุณาลองใหม่อีกครั้ง' });
  }
});

/**
 * 2.1 POST /api/auth/refresh
 */
authRouter.post('/refresh', authLimiter, async (req, res) => {
  try {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!rawRefresh) {
      return res.status(401).json({ error: 'ไม่พบเซสชันสำหรับต่ออายุ' });
    }

    const tokenHash = hashToken(rawRefresh);
    const stored = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!stored || stored.revokedAt) {
      if (stored?.userId) {
        await prisma.refreshToken.updateMany({
          where: { userId: stored.userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }
      clearAuthCookies(res);
      return res.status(401).json({ error: 'เซสชันไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่' });
    }

    if (stored.expiresAt < new Date() || !stored.user || stored.user.deletedAt || stored.user.isSuspended) {
      await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
      clearAuthCookies(res);
      return res.status(401).json({ error: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่' });
    }

    const claimed = await prisma.refreshToken.updateMany({
      where: { id: stored.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (claimed.count === 0) {
      await prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      clearAuthCookies(res);
      return res.status(401).json({ error: 'เซสชันไม่ถูกต้อง กรุณาเข้าสู่ระบบใหม่' });
    }

    const { accessToken } = await issueSessionTokens(res, stored.user);

    return res.json({
      token: accessToken,
      user: serializeSelfUser(stored.user),
    });
  } catch (error) {
    console.error('[Refresh Error]:', error);
    clearAuthCookies(res);
    return res.status(401).json({ error: 'ไม่สามารถต่ออายุเซสชันได้' });
  }
});

/**
 * 2.2 POST /api/auth/demo-session (Development only)
 */
authRouter.post('/demo-session', authLimiter, async (req, res) => {
  try {
    if (process.env.NODE_ENV !== 'development') {
      return res.status(403).json({ error: 'Demo role simulator is disabled in non-development environments' });
    }

    const { targetRole } = req.body;
    const roleKey = (targetRole || 'CUSTOMER').toUpperCase() === 'ADMIN' ? 'ADMIN' : 'CUSTOMER';

    const user = await prisma.user.findFirst({
      where: { role: roleKey, deletedAt: null },
      orderBy: { id: 'asc' },
    });

    if (!user) {
      return res.status(404).json({ error: `ไม่พบบัญชีทดสอบในบทบาท ${roleKey}` });
    }

    const { accessToken } = await issueSessionTokens(res, user);

    return res.json({
      message: `เข้าสู่โหมดทดสอบบทบาท ${roleKey} สำเร็จ`,
      token: accessToken,
      user: serializeSelfUser(user),
    });
  } catch (error) {
    console.error('[Demo Session Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถสร้างเซสชันทดสอบได้' });
  }
});

/**
 * 3–4.3 Profile, Consent, PDPA Export/Delete & Password/Email Verification routes
 */
authRouter.use('/', profilePdpaRouter);
authRouter.use('/', passwordEmailRouter);

/**
 * 5. POST /api/auth/logout
 */
authRouter.post('/logout', optionalUser, async (req, res) => {
  try {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME];
    if (rawRefresh) {
      await prisma.refreshToken.updateMany({
        where: { tokenHash: hashToken(rawRefresh), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    if (req.user) {
      invalidateUserCache(req.user.id);
      await recordAuthEvent(req, { userId: req.user.id, identifier: req.user.email, eventType: 'LOGOUT' });
    }
  } catch (err) {
    console.warn('[Logout Cleanup Notice]:', err.message);
  } finally {
    clearAuthCookies(res);
  }
  return res.json({ message: 'ออกจากระบบเรียบร้อยแล้ว' });
});
