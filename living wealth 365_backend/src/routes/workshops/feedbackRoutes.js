import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma.js';
import { authenticateUser, requireAdmin, optionalUser } from '../../middleware/auth.js';
import { leadLimiter } from '../../middleware/rateLimiter.js';

export const workshopFeedbackRouter = Router();

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const feedbackSchema = z.object({
  workshopId: z.string().max(120).nullable().optional(),
  workshopSlug: z.string().max(120).optional(),
  authorName: z.string().trim().min(2, 'กรุณาระบุชื่ออย่างน้อย 2 ตัวอักษร').max(80),
  authorRole: z.string().trim().max(100).optional().default(''),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  comment: z.string().trim().min(5, 'กรุณาเขียนความคิดเห็นอย่างน้อย 5 ตัวอักษร').max(1000),
  website: z.string().max(200).optional().default(''),
});

const updateFeedbackSchema = z.object({
  isApproved: z.boolean({ error: 'กรุณาระบุสถานะการอนุมัติเป็น true หรือ false' }),
});

workshopFeedbackRouter.get('/', optionalUser, async (req, res) => {
  try {
    const { workshopId } = req.query;
    const isAdmin = req.user?.role === 'ADMIN';

    const feedbacks = await prisma.workshopFeedback.findMany({
      where: {
        ...(isAdmin ? {} : { isApproved: true }),
        ...(workshopId ? { workshopId: String(workshopId) } : {}),
      },
      include: {
        workshop: { select: { id: true, slug: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 300,
    });

    if (!req.user) {
      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    } else {
      res.setHeader('Cache-Control', 'private, no-store');
    }
    res.json({ feedbacks });
  } catch (error) {
    console.error('[Get Workshop Feedbacks Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลรีวิวเวิร์กชอปได้' });
  }
});

workshopFeedbackRouter.post('/', leadLimiter, async (req, res) => {
  try {
    const parsed = feedbackSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'ข้อมูลรีวิวไม่ถูกต้อง';
      return res.status(400).json({ error: firstError });
    }

    const { workshopId, workshopSlug, authorName, authorRole, rating, comment, website } = parsed.data;

    // Silent honeypot drop for bots
    if (website && website.trim().length > 0) {
      return res.status(201).json({
        message: 'ขอบคุณสำหรับความคิดเห็น ทีมงานจะตรวจสอบและแสดงผลบนหน้าเว็บเร็วๆ นี้',
        feedback: { id: 'ignored', isApproved: false },
      });
    }

    let resolvedWorkshopId = null;
    if (workshopId && UUID_REGEX.test(workshopId)) {
      const ws = await prisma.workshop.findUnique({
        where: { id: workshopId },
        select: { id: true },
      });
      if (!ws) {
        return res.status(400).json({ error: 'ไม่พบหลักสูตรเวิร์กชอปที่ระบุ' });
      }
      resolvedWorkshopId = ws.id;
    } else if (workshopSlug) {
      const ws = await prisma.workshop.findUnique({
        where: { slug: workshopSlug },
        select: { id: true },
      });
      if (ws) resolvedWorkshopId = ws.id;
    }

    const feedback = await prisma.workshopFeedback.create({
      data: {
        workshopId: resolvedWorkshopId,
        authorName,
        authorRole: authorRole || 'ผู้เข้าร่วมเวิร์กชอป',
        rating,
        comment,
        isApproved: false,
      },
      include: {
        workshop: { select: { id: true, slug: true, title: true } },
      },
    });

    res.status(201).json({
      message: 'ขอบคุณสำหรับความคิดเห็น ทีมงานจะตรวจสอบและแสดงผลบนหน้าเว็บเร็วๆ นี้',
      feedback,
    });
  } catch (error) {
    if (error?.code === 'P2003') {
      return res.status(400).json({ error: 'ไม่พบหลักสูตรเวิร์กชอปที่ระบุ' });
    }
    console.error('[Create Workshop Feedback Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถส่งความคิดเห็นได้ กรุณาลองใหม่อีกครั้ง' });
  }
});

workshopFeedbackRouter.patch('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = updateFeedbackSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลอัปเดตไม่ถูกต้อง' });
    }

    const updated = await prisma.workshopFeedback.update({
      where: { id },
      data: { isApproved: parsed.data.isApproved },
      include: { workshop: { select: { id: true, slug: true, title: true } } },
    });

    res.json({ message: 'อัปเดตสถานะรีวิวเรียบร้อยแล้ว', feedback: updated });
  } catch (error) {
    if (error?.code === 'P2025') {
      return res.status(404).json({ error: 'ไม่พบความคิดเห็นที่ต้องการแก้ไข' });
    }
    console.error('[Update Workshop Feedback Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถอัปเดตสถานะรีวิวได้' });
  }
});

workshopFeedbackRouter.delete('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.workshopFeedback.delete({ where: { id } });
    res.json({ message: 'ลบความคิดเห็นเรียบร้อยแล้ว' });
  } catch (error) {
    if (error?.code === 'P2025') {
      return res.status(404).json({ error: 'ไม่พบความคิดเห็นที่ต้องการลบ' });
    }
    console.error('[Delete Workshop Feedback Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถลบความคิดเห็นได้' });
  }
});
