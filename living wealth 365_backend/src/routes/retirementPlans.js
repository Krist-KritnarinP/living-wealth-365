import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { optionalUser, authenticateUser, requireAdmin } from '../middleware/auth.js';
import { leadLimiter } from '../middleware/rateLimiter.js';
import { encrypt, decryptFields } from '../lib/crypto.js';

export const retirementPlansRouter = Router();

const VALID_STATUSES = ['NEW', 'CONTACTED', 'CLOSED', 'CANCELLED'];
const SUBMISSION_PII_FIELDS = ['phone', 'lineId', 'notes'];

const createSubmissionSchema = z.object({
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: 'จำเป็นต้องให้ความยินยอมตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA) ก่อนบันทึกข้อมูล',
    }),
  }),
  consentVersion: z.string().trim().max(40).optional().default('PDPA-2562-v1'),
  name: z.string().trim().min(2, 'กรุณาระบุชื่อ-นามสกุลอย่างน้อย 2 ตัวอักษร').max(100),
  phone: z
    .string()
    .trim()
    .min(9, 'กรุณาระบุเบอร์โทรศัพท์ให้ถูกต้อง (9–15 หลัก)')
    .max(20),
  lineId: z.string().trim().max(80).optional().default(''),
  preferredTime: z.string().trim().max(80).optional().default(''),
  mode: z.enum(['BASIC', 'ADVANCED']).default('BASIC'),
  inputs: z.record(z.string(), z.unknown()),
  summary: z.record(z.string(), z.unknown()),
  monthlyExpense: z.coerce.number().min(0).max(100000000).default(0),
  monthlyIncome: z.coerce.number().min(0).max(100000000).default(0),
  monthlyGap: z.coerce.number().min(-100000000).max(100000000).default(0),
  requiredFund: z.coerce.number().min(0).max(10000000000).nullable().optional(),
  projectedFund: z.coerce.number().min(0).max(10000000000).nullable().optional(),
  notes: z.string().trim().max(1500).optional().default(''),
  // Lightweight spam honeypot (must stay blank)
  website: z.string().max(200).optional().default(''),
});

const updateSubmissionSchema = z.object({
  status: z.enum(VALID_STATUSES).optional(),
  notes: z.string().trim().max(2000).optional(),
});

const formatBaht = (n) =>
  `฿${Math.round(Number(n) || 0).toLocaleString('th-TH')}`;

/**
 * 1. POST /api/retirement-plans
 * บันทึกผลคำนวณแผนงบประมาณหลังเกษียณ (เก็บข้อมูลเฉพาะเมื่อ consentAccepted === true)
 * พร้อมสร้างรายการติดตามใน Lead Pipeline ให้ ทีมงาน Living Wealth 365
 */
retirementPlansRouter.post('/', leadLimiter, optionalUser, async (req, res) => {
  try {
    const parsed = createSubmissionSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return res.status(400).json({
        error: firstIssue?.message || 'ข้อมูลไม่ครบถ้วนหรือไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง',
      });
    }

    const data = parsed.data;

    // Silent honeypot drop for bots
    if (data.website && data.website.trim().length > 0) {
      return res.status(201).json({
        message: 'บันทึกข้อมูลเรียบร้อยแล้ว',
        submission: { id: 'ignored' },
      });
    }

    const monthlyExpense = Math.round(data.monthlyExpense);
    const monthlyIncome = Math.round(data.monthlyIncome);
    const monthlyGap = Math.round(data.monthlyGap);

    const leadSummaryLines = [
      `[LW365 Retirement Budget — โหมด ${data.mode === 'ADVANCED' ? 'วางแผนเชิงลึก' : 'พื้นฐาน'}]`,
      `ความยินยอม PDPA: ยินยอมแล้ว (${data.consentVersion})`,
      `รายจ่ายหลังเกษียณ: ${formatBaht(monthlyExpense)} / เดือน`,
      `รายได้หลังเกษียณ: ${formatBaht(monthlyIncome)} / เดือน`,
      `ส่วนต่างรายรับ-รายจ่าย: ${monthlyGap >= 0 ? '+' : ''}${formatBaht(monthlyGap)} / เดือน (${formatBaht(monthlyGap * 12)} / ปี)`,
    ];

    if (data.mode === 'ADVANCED' && data.requiredFund != null && data.projectedFund != null) {
      leadSummaryLines.push(
        `เงินก้อนเป้าหมาย ณ วันเกษียณ: ${formatBaht(data.requiredFund)} | เงินสะสมคาดการณ์: ${formatBaht(data.projectedFund)}`
      );
    }
    if (data.lineId) {
      leadSummaryLines.push(`LINE ID: ${data.lineId}`);
    }
    if (data.notes) {
      leadSummaryLines.push(`หมายเหตุเพิ่มเติม: ${data.notes}`);
    }

    const [submission, lead] = await prisma.$transaction([
      prisma.retirementPlanSubmission.create({
        data: {
          consentAccepted: true,
          consentVersion: data.consentVersion,
          consentAt: new Date(),
          name: data.name,
          phone: encrypt(data.phone),
          lineId: data.lineId ? encrypt(data.lineId) : null,
          preferredTime: data.preferredTime || null,
          mode: data.mode,
          inputsJson: data.inputs,
          summaryJson: data.summary,
          monthlyExpense,
          monthlyIncome,
          monthlyGap,
          requiredFund: data.requiredFund ?? null,
          projectedFund: data.projectedFund ?? null,
          status: 'NEW',
          notes: data.notes ? encrypt(data.notes) : null,
          userId: req.user?.id || null,
        },
      }),
      prisma.lead.create({
        data: {
          name: data.name,
          phone: encrypt(data.phone),
          interest:
            data.mode === 'ADVANCED'
              ? 'วางแผนเกษียณเชิงลึก (LW365 Retirement Planner)'
              : 'วางแผนงบประมาณหลังเกษียณ (LW365 Budget Calculator)',
          preferredTime: data.preferredTime || null,
          notes: encrypt(leadSummaryLines.join('\n')),
          userId: req.user?.id || null,
          status: 'NEW',
        },
      }),
    ]);

    return res.status(201).json({
      message: 'บันทึกแผนและส่งข้อมูลให้ที่ปรึกษาเรียบร้อยแล้ว ทีมงานจะติดต่อกลับภายใน 24 ชั่วโมง',
      submission: decryptFields(submission, SUBMISSION_PII_FIELDS),
      leadId: lead.id,
    });
  } catch (error) {
    console.error('[Create Retirement Plan Submission Error]:', error);
    return res.status(500).json({
      error: 'ไม่สามารถบันทึกข้อมูลแผนได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
    });
  }
});

/**
 * 2. GET /api/retirement-plans
 * ดึงรายการแผนหลังเกษียณที่ลูกค้ายินยอมบันทึกไว้ (Admin เท่านั้น หรือ Customer ดูเฉพาะของตนเอง)
 */
retirementPlansRouter.get('/', authenticateUser, async (req, res) => {
  try {
    const { status } = req.query;

    if (req.user.role === 'ADMIN') {
      const whereClause =
        status && VALID_STATUSES.includes(String(status).toUpperCase())
          ? { status: String(status).toUpperCase() }
          : {};

      const submissions = await prisma.retirementPlanSubmission.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, username: true, email: true, name: true },
          },
        },
      });
      return res.json({
        submissions: submissions.map((s) => decryptFields(s, SUBMISSION_PII_FIELDS)),
      });
    }

    const ownSubmissions = await prisma.retirementPlanSubmission.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({
      submissions: ownSubmissions.map((s) => decryptFields(s, SUBMISSION_PII_FIELDS)),
    });
  } catch (error) {
    console.error('[Get Retirement Plan Submissions Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลแผนหลังเกษียณได้' });
  }
});

/**
 * 3. PATCH /api/retirement-plans/:id
 * อัปเดตสถานะการติดตามหรือโน้ต (Admin เท่านั้น)
 */
retirementPlansRouter.patch('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = updateSubmissionSchema.safeParse({
      status: req.body?.status ? String(req.body.status).toUpperCase() : undefined,
      notes: req.body?.notes,
    });
    if (!parsed.success) {
      return res.status(400).json({ error: 'ข้อมูลสำหรับอัปเดตไม่ถูกต้อง' });
    }

    const updated = await prisma.retirementPlanSubmission.update({
      where: { id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.notes !== undefined
          ? { notes: parsed.data.notes ? encrypt(parsed.data.notes) : null }
          : {}),
      },
    });
    return res.json({
      message: 'อัปเดตสถานะสำเร็จ',
      submission: decryptFields(updated, SUBMISSION_PII_FIELDS),
    });
  } catch (error) {
    console.error('[Update Retirement Plan Submission Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถอัปเดตข้อมูลได้' });
  }
});

/**
 * 4. DELETE /api/retirement-plans/:id
 * ลบข้อมูลแผนหลังเกษียณ (รองรับสิทธิการขอลบข้อมูลตาม PDPA — Admin เท่านั้น)
 */
retirementPlansRouter.delete('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.retirementPlanSubmission.delete({ where: { id } });
    return res.json({ message: 'ลบข้อมูลเรียบร้อยแล้ว' });
  } catch (error) {
    console.error('[Delete Retirement Plan Submission Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถลบข้อมูลได้' });
  }
});
