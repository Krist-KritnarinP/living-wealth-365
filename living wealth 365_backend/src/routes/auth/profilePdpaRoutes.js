import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../../lib/prisma.js';
import { authenticateUser } from '../../middleware/auth.js';
import { sensitiveActionLimiter } from '../../middleware/rateLimiter.js';
import { encryptField, generateOpaqueToken, clearAuthCookies } from '../../lib/security.js';
import { invalidateUserCache } from '../../lib/userCache.js';
import {
  updateProfileSchema,
  consentSchema,
  recordAuthEvent,
  serializeSelfUser,
} from './helpers.js';

export const profilePdpaRouter = Router();

/**
 * GET /api/auth/me
 */
profilePdpaRouter.get('/me', authenticateUser, async (req, res) => {
  return res.json({ user: req.user });
});

/**
 * PATCH /api/auth/profile
 */
profilePdpaRouter.patch('/profile', authenticateUser, async (req, res) => {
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

    invalidateUserCache(req.user.id);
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
 * PUT /api/auth/consent
 * บันทึกหรือถอนความยินยอม Analytics Cookie ของสมาชิก (PDPA ม.19)
 */
profilePdpaRouter.put('/consent', authenticateUser, async (req, res) => {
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

    if (!parsed.data.analyticsConsent) {
      await prisma.memberVisitLog.deleteMany({ where: { userId: req.user.id } });
    }

    invalidateUserCache(req.user.id);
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
 * GET /api/auth/export-my-data
 * สิทธิ์ตาม PDPA ม.31: ขอรับสำเนาข้อมูลส่วนบุคคลของตนเอง
 */
profilePdpaRouter.get('/export-my-data', authenticateUser, sensitiveActionLimiter, async (req, res) => {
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
        select: {
          id: true,
          mode: true,
          archetypeKey: true,
          scoreO: true,
          scoreC: true,
          scoreE: true,
          scoreA: true,
          scoreN: true,
          createdAt: true,
        },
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
 * DELETE /api/auth/me
 * สิทธิ์ตาม PDPA ม.33: ขอลบบัญชี / Anonymize ข้อมูลส่วนบุคคล (ต้องยืนยันรหัสผ่าน)
 */
profilePdpaRouter.delete('/me', authenticateUser, sensitiveActionLimiter, async (req, res) => {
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
      prisma.emailToken.deleteMany({ where: { userId: fullUser.id } }),
      prisma.lead.updateMany({
        where: { userId: fullUser.id },
        data: { name: 'ผู้ใช้ที่ขอลบบัญชี', phone: '', notes: null },
      }),
      prisma.order.updateMany({
        where: { userId: fullUser.id },
        data: { customerName: 'ผู้ใช้ที่ขอลบบัญชี', customerPhone: '', notes: null },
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
          emailVerifiedAt: null,
          passwordChangedAt: new Date(),
          password: anonPassword,
          analyticsConsent: false,
          deletedAt: new Date(),
        },
      }),
    ]);

    invalidateUserCache(fullUser.id);
    await recordAuthEvent(req, { userId: fullUser.id, identifier: `deleted_${shortId}`, eventType: 'ACCOUNT_DELETED' });
    clearAuthCookies(res);

    return res.json({ message: 'ลบบัญชีและทำให้ข้อมูลส่วนบุคคลไม่สามารถระบุตัวตนได้เรียบร้อยแล้ว' });
  } catch (error) {
    console.error('[Delete Account Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถลบบัญชีได้ กรุณาลองใหม่อีกครั้ง' });
  }
});
