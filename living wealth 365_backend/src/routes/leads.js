import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { optionalUser, authenticateUser, requireAdmin } from '../middleware/auth.js';
import { leadLimiter } from '../middleware/rateLimiter.js';
import { encrypt, decryptFields } from '../lib/crypto.js';
import { getBangkokDateKey } from '../lib/security.js';

export const leadsRouter = Router();

const LEAD_PII_FIELDS = ['phone', 'notes'];
const VALID_LEAD_STATUSES = ['NEW', 'CONTACTED', 'CLOSED', 'CANCELLED'];

const createLeadSchema = z.object({
  name: z.string().trim().min(2, 'กรุณาระบุชื่ออย่างน้อย 2 ตัวอักษร').max(120),
  phone: z
    .string()
    .trim()
    .min(9, 'กรุณากรอกเบอร์โทรศัพท์ที่ถูกต้อง (9–15 หลัก)')
    .max(25)
    .refine((v) => v.replace(/\D/g, '').length >= 9, 'กรุณากรอกเบอร์โทรศัพท์อย่างน้อย 9 หลัก'),
  interest: z.string().trim().min(1, 'กรุณาระบุหัวข้อหรือบริการที่สนใจ').max(200),
  preferredTime: z.string().trim().max(120).nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  website: z.string().max(200).optional().default(''),
});

const updateLeadSchema = z.object({
  status: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .refine((v) => VALID_LEAD_STATUSES.includes(v), 'สถานะคำขอไม่ถูกต้อง')
    .optional(),
  notes: z.string().max(4000).nullable().optional(),
});

/**
 * 1. POST /api/leads
 * ส่งแบบฟอร์มขอคำปรึกษา / ขอติดต่อกลับ (สาธารณะ หรือสมาชิกล็อกอิน)
 */
leadsRouter.post('/', leadLimiter, optionalUser, async (req, res) => {
  try {
    const parsed = createLeadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'กรุณากรอกชื่อ, เบอร์โทรศัพท์ และบริการที่สนใจ' });
    }
    const { name, phone, interest, preferredTime, notes, website } = parsed.data;

    // Silent honeypot drop for bots
    if (website && website.trim().length > 0) {
      return res.status(201).json({
        message: 'ส่งคำขอคำปรึกษาเรียบร้อยแล้ว ทีมงานจะติดต่อกลับภายใน 24 ชั่วโมง',
        lead: { id: 'ignored' },
      });
    }

    const newLead = await prisma.lead.create({
      data: {
        name,
        phone: encrypt(phone),
        interest,
        preferredTime: preferredTime || null,
        notes: notes ? encrypt(notes) : null,
        userId: req.user?.id || null,
        status: 'NEW',
      },
    });

    // อัปเดตสถิติ Lead รายวัน (Anonymous Aggregate)
    const todayKey = getBangkokDateKey();
    await prisma.dailyAnalyticsSummary
      .upsert({
        where: { date: todayKey },
        create: { date: todayKey, newLeads: 1 },
        update: { newLeads: { increment: 1 } },
      })
      .catch(() => {});

    res.status(201).json({
      message: 'ส่งคำขอคำปรึกษาเรียบร้อยแล้ว ทีมงานจะติดต่อกลับภายใน 24 ชั่วโมง',
      lead: decryptFields(newLead, LEAD_PII_FIELDS),
    });
  } catch (error) {
    console.error('[Create Lead Error]:', error);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการส่งข้อมูล กรุณาลองใหม่อีกครั้ง' });
  }
});

/**
 * 2. GET /api/leads
 * ดึงรายการ Leads
 * - ถ้าเป็น Admin: ดูได้ทั้งหมด พร้อม filter status
 * - ถ้าเป็น Customer: ดูเฉพาะของตนเอง
 */
leadsRouter.get('/', authenticateUser, async (req, res) => {
  try {
    const { status } = req.query;

    if (req.user.role === 'ADMIN') {
      const normalizedStatus = status ? String(status).trim().toUpperCase() : '';
      if (normalizedStatus && !VALID_LEAD_STATUSES.includes(normalizedStatus)) {
        return res.status(400).json({ error: 'สถานะคำขอไม่ถูกต้อง' });
      }
      const whereClause = normalizedStatus ? { status: normalizedStatus } : {};
      const leads = await prisma.lead.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        take: 500,
        include: {
          user: {
            select: { id: true, username: true, email: true, name: true },
          },
        },
      });
      return res.json({ leads: leads.map((lead) => decryptFields(lead, LEAD_PII_FIELDS)) });
    }

    // สำหรับ Customer: ดูเฉพาะของตนเอง
    const customerLeads = await prisma.lead.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ leads: customerLeads.map((lead) => decryptFields(lead, LEAD_PII_FIELDS)) });
  } catch (error) {
    console.error('[Get Leads Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลคำขอได้' });
  }
});

/**
 * 3. PATCH /api/leads/:id
 * อัปเดตสถานะ Lead หรือโน้ตของที่ปรึกษา (สำหรับ Admin เท่านั้น)
 */
leadsRouter.patch('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = updateLeadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลอัปเดตไม่ถูกต้อง' });
    }
    const { status, notes } = parsed.data;

    const updatedLead = await prisma.lead.update({
      where: { id },
      data: {
        status,
        notes: notes !== undefined ? (notes ? encrypt(notes) : null) : undefined,
      },
    });

    res.json({
      message: 'อัปเดตสถานะสำเร็จ',
      lead: decryptFields(updatedLead, LEAD_PII_FIELDS),
    });
  } catch (error) {
    if (error?.code === 'P2025') {
      return res.status(404).json({ error: 'ไม่พบข้อมูลคำขอที่ต้องการแก้ไข' });
    }
    console.error('[Update Lead Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถอัปเดตสถานะได้' });
  }
});

/**
 * 4. DELETE /api/leads/:id
 * ลบข้อมูล Lead (สำหรับ Admin เท่านั้น)
 */
leadsRouter.delete('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.lead.delete({
      where: { id },
    });
    res.json({ message: 'ลบข้อมูลคำขอสำเร็จ' });
  } catch (error) {
    if (error?.code === 'P2025') {
      return res.status(404).json({ error: 'ไม่พบข้อมูลคำขอที่ต้องการลบ' });
    }
    console.error('[Delete Lead Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถลบข้อมูลคำขอได้' });
  }
});
