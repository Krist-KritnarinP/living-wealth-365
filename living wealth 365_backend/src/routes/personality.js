import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticateUser, optionalUser } from '../middleware/auth.js';
import { analyticsLimiter } from '../middleware/rateLimiter.js';
import { getBangkokDateKey } from '../lib/security.js';
import { withDateLock } from '../lib/dailySummaryQueue.js';

export const personalityRouter = Router();

const VALID_ARCHETYPES = [
  'CALM_ARCHITECT',
  'MINDFUL_EXPLORER',
  'WARM_GUARDIAN',
  'STEADY_STEWARD',
  'VISIONARY_CATALYST',
  'THOUGHTFUL_STRATEGIST',
  'HARMONIOUS_BRIDGE',
  'BALANCED_NAVIGATOR',
];

const saveSchema = z.object({
  mode: z.enum(['FAST', 'DEEP']),
  archetypeKey: z.enum(VALID_ARCHETYPES),
  scores: z.object({
    O: z.number().int().min(0).max(100),
    C: z.number().int().min(0).max(100),
    E: z.number().int().min(0).max(100),
    A: z.number().int().min(0).max(100),
    N: z.number().int().min(0).max(100),
  }),
  consentAccepted: z.literal(true, {
    error: 'กรุณายืนยันความยินยอมตาม PDPA ก่อนบันทึกผลประเมิน',
  }),
});

const anonymousStatSchema = z.object({
  mode: z.enum(['FAST', 'DEEP']),
  archetypeKey: z.enum(VALID_ARCHETYPES),
});

async function incrementDailyPersonalityStat(mode, archetypeKey) {
  const dateKey = getBangkokDateKey();
  await withDateLock(dateKey, async () => {
    const existing = await prisma.dailyAnalyticsSummary.findUnique({ where: { date: dateKey } });
    const prev =
      existing?.personalityStatsJson && typeof existing.personalityStatsJson === 'object'
        ? existing.personalityStatsJson
        : {};
    const archetypes =
      prev.archetypes && typeof prev.archetypes === 'object' ? { ...prev.archetypes } : {};
    archetypes[archetypeKey] = (Number(archetypes[archetypeKey]) || 0) + 1;

    const next = {
      total: (Number(prev.total) || 0) + 1,
      fast: (Number(prev.fast) || 0) + (mode === 'FAST' ? 1 : 0),
      deep: (Number(prev.deep) || 0) + (mode === 'DEEP' ? 1 : 0),
      archetypes,
    };

    await prisma.dailyAnalyticsSummary.upsert({
      where: { date: dateKey },
      create: { date: dateKey, personalityStatsJson: next },
      update: { personalityStatsJson: next },
    });
  });
}

/**
 * 1. POST /api/personality/anonymous-stat
 * นับสถิติการทำแบบประเมินแบบไม่ระบุตัวตน 100% (สำหรับ Guest & ภาพรวม Admin Insights)
 */
personalityRouter.post('/anonymous-stat', analyticsLimiter, optionalUser, async (req, res) => {
  try {
    if (req.user?.role === 'ADMIN') {
      return res.status(204).end();
    }
    const parsed = anonymousStatSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(204).end();
    }
    await incrementDailyPersonalityStat(parsed.data.mode, parsed.data.archetypeKey);
    return res.status(204).end();
  } catch (err) {
    console.warn('[Personality Stat Notice]:', err.message);
    return res.status(204).end();
  }
});

/**
 * 2. GET /api/personality/my
 * ดึงประวัติผลประเมินบุคลิกภาพของสมาชิกที่ล็อกอิน (ซิงก์ข้ามเครื่อง สูงสุด 20 รายการล่าสุด)
 */
personalityRouter.get('/my', authenticateUser, async (req, res) => {
  try {
    const rows = await prisma.personalityAssessment.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return res.json({
      assessments: rows.map((r) => ({
        id: r.id,
        mode: r.mode,
        archetypeKey: r.archetypeKey,
        scores: { O: r.scoreO, C: r.scoreC, E: r.scoreE, A: r.scoreA, N: r.scoreN },
        createdAt: r.createdAt,
      })),
    });
  } catch (error) {
    console.error('[Get Personality History Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถโหลดประวัติผลประเมินได้' });
  }
});

/**
 * 3. POST /api/personality/save
 * บันทึกผลประเมินสรุป 5 มิติลงบัญชีสมาชิก (เก็บเฉพาะคะแนน ~250 bytes, ไม่เก็บคำตอบดิบ)
 */
personalityRouter.post('/save', authenticateUser, async (req, res) => {
  try {
    const parsed = saveSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลผลประเมินไม่ถูกต้อง' });
    }

    const { mode, archetypeKey, scores } = parsed.data;
    const saved = await prisma.personalityAssessment.create({
      data: {
        userId: req.user.id,
        mode,
        archetypeKey,
        scoreO: scores.O,
        scoreC: scores.C,
        scoreE: scores.E,
        scoreA: scores.A,
        scoreN: scores.N,
        consentAccepted: true,
        consentVersion: 'PDPA-2562-v1',
      },
    });

    return res.status(201).json({
      message: 'บันทึกผลประเมินลงบัญชีของคุณเรียบร้อยแล้ว',
      assessment: {
        id: saved.id,
        mode: saved.mode,
        archetypeKey: saved.archetypeKey,
        scores: {
          O: saved.scoreO,
          C: saved.scoreC,
          E: saved.scoreE,
          A: saved.scoreA,
          N: saved.scoreN,
        },
        createdAt: saved.createdAt,
      },
    });
  } catch (error) {
    console.error('[Save Personality Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถบันทึกผลประเมินได้ กรุณาลองใหม่อีกครั้ง' });
  }
});

/**
 * 4. DELETE /api/personality/:id
 * สมาชิกลบผลประเมินของตนเองได้ทุกเมื่อตามสิทธิ์ PDPA
 */
personalityRouter.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const deleted = await prisma.personalityAssessment.deleteMany({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (deleted.count === 0) {
      return res.status(404).json({ error: 'ไม่พบผลประเมินที่ต้องการลบ' });
    }
    return res.json({ message: 'ลบผลประเมินเรียบร้อยแล้ว' });
  } catch (error) {
    console.error('[Delete Personality Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถลบผลประเมินได้' });
  }
});
