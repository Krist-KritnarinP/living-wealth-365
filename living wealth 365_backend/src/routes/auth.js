import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { signToken } from '../lib/jwt.js';
import { authenticateUser, optionalUser } from '../middleware/auth.js';
import { authLimiter, sensitiveActionLimiter } from '../middleware/rateLimiter.js';
import {
  encryptField,
  decryptField,
  hashIp,
  hashToken,
  generateOpaqueToken,
  parseDeviceInfo,
  getClientIp,
  getBangkokDateKey,
  setAuthCookies,
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
  maybePruneExpiredData,
} from '../lib/security.js';

export const authRouter = Router();

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username ต้องมีความยาวอย่างน้อย 3 ตัวอักษร')
    .max(30, 'Username ต้องมีความยาวไม่เกิน 30 ตัวอักษร')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username ต้องเป็นภาษาอังกฤษ ตัวเลข หรือ _ เท่านั้น'),
  name: z.string().trim().min(2, 'กรุณากรอกชื่อ-นามสกุลอย่างน้อย 2 ตัวอักษร').max(100),
  email: z.string().trim().email('รูปแบบอีเมลไม่ถูกต้อง').max(100),
  password: z.string().min(8, 'รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษรตามมาตรฐานความปลอดภัย').max(128),
  phone: z.string().trim().max(20).nullable().optional(),
  birthDate: z.string().nullable().optional(),
  analyticsConsent: z.boolean().optional(),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'ชื่อ-นามสกุลต้องมีอย่างน้อย 2 ตัวอักษร').max(100).optional(),
  phone: z.string().trim().max(20).nullable().optional(),
  birthDate: z.string().nullable().optional(),
});

const consentSchema = z.object({
  analyticsConsent: z.boolean(),
  consentVersion: z.string().trim().max(40).optional().default('PDPA-2562-v1'),
});

async function recordAuthEvent(req, { userId = null, identifier = '', eventType }) {
  try {
    const { deviceType, browser } = parseDeviceInfo(req.headers['user-agent']);
    const ipHash = hashIp(getClientIp(req));
    await prisma.authEventLog.create({
      data: {
        userId,
        identifier: String(identifier || '').slice(0, 120),
        eventType,
        ipHash,
        deviceType,
        browser,
      },
    });
  } catch (err) {
    console.warn('[AuthEventLog Notice]:', err.message);
  }
}

async function issueSessionTokens(res, user) {
  const accessToken = signToken({
    id: user.id,
    username: user.username,
    role: user.role,
  });

  const rawRefresh = generateOpaqueToken();
  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(rawRefresh),
      userId: user.id,
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    },
  });

  setAuthCookies(res, accessToken, rawRefresh);
  return { accessToken };
}

function serializeSelfUser(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    email: user.email,
    phone: decryptField(user.phone),
    birthDate: user.birthDate,
    role: user.role,
    analyticsConsent: Boolean(user.analyticsConsent),
    consentVersion: user.consentVersion || 'PDPA-2562-v1',
    lastLoginAt: user.lastLoginAt || null,
    loginCount: user.loginCount || 0,
    createdAt: user.createdAt,
  };
}

/**
 * 1. POST /api/auth/register
 * สมัครสมาชิกใหม่ (bcrypt hash + AES-256-GCM phone + HttpOnly Cookies + Auth Log)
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

    // แฮชรหัสผ่านด้วย bcrypt (salt rounds: 10) — ห้ามเก็บ plaintext เด็ดขาด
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
        role: 'CUSTOMER', // ป้องกัน Privilege Escalation เสมอ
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
 * เข้าสู่ระบบพร้อมระบบ Brute-Force Lockout + Auth Event Log + HttpOnly Secure Cookie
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
 * ต่ออายุ Access Token อัตโนมัติด้วย Rotating Refresh Token ใน HttpOnly Cookie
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

    // ตรวจพบการนำ Refresh Token ที่ถูกใช้งานไปแล้วกลับมาใช้ซ้ำ (Token Reuse Detection)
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

    // หมุน Refresh Token ใหม่แบบ Atomic (ป้องกัน race condition จากการยิง /refresh พร้อมกัน)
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
 * 3. GET /api/auth/me
 */
authRouter.get('/me', authenticateUser, async (req, res) => {
  return res.json({ user: req.user });
});

/**
 * 4. PATCH /api/auth/profile
 */
authRouter.patch('/profile', authenticateUser, async (req, res) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลอัปเดตไม่ถูกต้อง' });
    }

    const { name, phone, birthDate } = parsed.data;
    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        name: name !== undefined ? name.trim() : undefined,
        phone: phone !== undefined ? (phone ? encryptField(phone.trim()) : null) : undefined,
        birthDate: birthDate !== undefined ? (birthDate ? new Date(birthDate) : null) : undefined,
      },
    });

    return res.json({
      message: 'บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว',
      user: serializeSelfUser(updatedUser),
    });
  } catch (error) {
    console.error('[Update Profile Error]:', error);
    return res.status(500).json({ error: 'เกิดข้อผิดพลาดในการบันทึกข้อมูล' });
  }
});

/**
 * 4.1 PUT /api/auth/consent
 * บันทึกหรือถอนความยินยอม Analytics Cookie ของสมาชิก (PDPA ม.19)
 */
authRouter.put('/consent', authenticateUser, async (req, res) => {
  try {
    const parsed = consentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'ข้อมูลความยินยอมไม่ถูกต้อง' });
    }

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        analyticsConsent: parsed.data.analyticsConsent,
        consentVersion: parsed.data.consentVersion,
        consentUpdatedAt: new Date(),
      },
    });

    // หากผู้ใช้ถอนความยินยอม ให้ลบประวัติการเยี่ยมชมย้อนหลังของคนนั้นทันที (PDPA Right to Withdraw)
    if (!parsed.data.analyticsConsent) {
      await prisma.memberVisitLog.deleteMany({ where: { userId: req.user.id } });
    }

    return res.json({
      message: 'บันทึกการตั้งค่าความเป็นส่วนตัวเรียบร้อยแล้ว',
      user: serializeSelfUser(updated),
    });
  } catch (error) {
    console.error('[Consent Update Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถบันทึกการตั้งค่าได้' });
  }
});

/**
 * 4.2 GET /api/auth/export-my-data
 * สิทธิ์ตาม PDPA ม.31: ขอรับสำเนาข้อมูลส่วนบุคคลของตนเอง
 */
authRouter.get('/export-my-data', authenticateUser, sensitiveActionLimiter, async (req, res) => {
  try {
    const [leads, orders, retirementPlans, wishlists, authEvents, personalityAssessments] = await Promise.all([
      prisma.lead.findMany({
        where: { userId: req.user.id },
        select: { id: true, interest: true, preferredTime: true, status: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.findMany({
        where: { userId: req.user.id },
        select: {
          orderCode: true,
          status: true,
          totalAmount: true,
          createdAt: true,
          items: { select: { productName: true, quantity: true, unitPrice: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.retirementPlanSubmission.findMany({
        where: { userId: req.user.id },
        select: {
          id: true,
          mode: true,
          monthlyExpense: true,
          monthlyIncome: true,
          monthlyGap: true,
          consentAt: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.wishlist.findMany({
        where: { userId: req.user.id },
        include: { product: { select: { name: true, category: true } } },
      }),
      prisma.authEventLog.findMany({
        where: { userId: req.user.id },
        select: { eventType: true, deviceType: true, browser: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 30,
      }),
      prisma.personalityAssessment.findMany({
        where: { userId: req.user.id },
        select: { id: true, mode: true, archetypeKey: true, scoreO: true, scoreC: true, scoreE: true, scoreA: true, scoreN: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return res.json({
      exportedAt: new Date().toISOString(),
      policyVersion: 'PDPA-2562-v1',
      profile: req.user,
      leads,
      orders,
      retirementPlans,
      personalityAssessments,
      wishlists: wishlists.map((w) => ({ product: w.product?.name, savedAt: w.createdAt })),
      recentAuthActivity: authEvents,
    });
  } catch (error) {
    console.error('[Export My Data Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถดึงสำเนาข้อมูลได้' });
  }
});

/**
 * 4.3 DELETE /api/auth/me
 * สิทธิ์ตาม PDPA ม.33: ขอลบบัญชี / Anonymize ข้อมูลส่วนบุคคล (ต้องยืนยันรหัสผ่าน)
 */
authRouter.delete('/me', authenticateUser, sensitiveActionLimiter, async (req, res) => {
  try {
    if (req.user.role === 'ADMIN') {
      return res.status(403).json({ error: 'ไม่สามารถลบบัญชีผู้ดูแลระบบหลักผ่านหน้านี้ได้' });
    }

    const password = String(req.body?.password || '');
    if (!password) {
      return res.status(400).json({ error: 'กรุณากรอกรหัสผ่านปัจจุบันเพื่อยืนยันการลบบัญชี' });
    }

    const fullUser = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!fullUser) {
      return res.status(404).json({ error: 'ไม่พบบัญชีผู้ใช้งาน' });
    }

    const isMatch = await bcrypt.compare(password, fullUser.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'รหัสผ่านไม่ถูกต้อง' });
    }

    const shortId = fullUser.id.slice(0, 8);
    const anonPassword = await bcrypt.hash(generateOpaqueToken(), 10);

    await prisma.$transaction([
      prisma.memberVisitLog.deleteMany({ where: { userId: fullUser.id } }),
      prisma.personalityAssessment.deleteMany({ where: { userId: fullUser.id } }),
      prisma.retirementPlanSubmission.deleteMany({ where: { userId: fullUser.id } }),
      prisma.cartItem.deleteMany({ where: { userId: fullUser.id } }),
      prisma.wishlist.deleteMany({ where: { userId: fullUser.id } }),
      prisma.refreshToken.deleteMany({ where: { userId: fullUser.id } }),
      prisma.lead.updateMany({
        where: { userId: fullUser.id },
        data: {
          name: 'ผู้ใช้ที่ขอลบบัญชี',
          phone: '',
          notes: null,
        },
      }),
      prisma.order.updateMany({
        where: { userId: fullUser.id },
        data: {
          customerName: 'ผู้ใช้ที่ขอลบบัญชี',
          customerPhone: '',
          notes: null,
        },
      }),
      prisma.authEventLog.updateMany({
        where: { userId: fullUser.id },
        data: { identifier: `deleted_${shortId}` },
      }),
      prisma.user.update({
        where: { id: fullUser.id },
        data: {
          name: 'ผู้ใช้ที่ขอลบบัญชี',
          username: `deleted_${shortId}_${Date.now().toString().slice(-4)}`,
          email: `deleted_${shortId}_${Date.now().toString().slice(-4)}@anonymized.local`,
          phone: null,
          birthDate: null,
          password: anonPassword,
          analyticsConsent: false,
          deletedAt: new Date(),
        },
      }),
    ]);

    await recordAuthEvent(req, { userId: fullUser.id, identifier: `deleted_${shortId}`, eventType: 'ACCOUNT_DELETED' });
    clearAuthCookies(res);

    return res.json({ message: 'ลบบัญชีและทำให้ข้อมูลส่วนบุคคลไม่สามารถระบุตัวตนได้เรียบร้อยแล้ว' });
  } catch (error) {
    console.error('[Delete Account Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถลบบัญชีได้ กรุณาลองใหม่อีกครั้ง' });
  }
});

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
      await recordAuthEvent(req, { userId: req.user.id, identifier: req.user.email, eventType: 'LOGOUT' });
    }
  } catch (err) {
    console.warn('[Logout Cleanup Notice]:', err.message);
  } finally {
    clearAuthCookies(res);
  }
  return res.json({ message: 'ออกจากระบบเรียบร้อยแล้ว' });
});
