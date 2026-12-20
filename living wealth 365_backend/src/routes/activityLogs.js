import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticateUser, requireAdmin } from '../middleware/auth.js';

export const activityLogsRouter = Router();

const createLogSchema = z.object({
  actionType: z.string().trim().max(40).optional().default('UPDATE'),
  entityType: z.string().trim().max(60).optional().default('SYSTEM'),
  targetTitle: z.string().trim().max(300).optional().default('รายการในระบบ'),
  details: z.string().trim().max(2000).optional().default(''),
  securityPin: z.string().trim().max(20).optional().default('N/A'),
});

function formatLog(row) {
  return {
    id: row.id,
    timestamp: row.createdAt.toISOString(),
    adminName: row.adminName,
    adminEmail: row.adminEmail,
    actionType: row.actionType,
    entityType: row.entityType,
    targetTitle: row.targetTitle,
    details: row.details,
    securityPin: row.securityPin,
  };
}

/**
 * 1. GET /api/activity-logs
 * ดึงประวัติการทำงานของ Admin ล่าสุด (สูงสุด 300 รายการ)
 */
activityLogsRouter.get('/', authenticateUser, requireAdmin, async (_req, res) => {
  try {
    const rows = await prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 300,
    });
    return res.json({ logs: rows.map(formatLog) });
  } catch (error) {
    console.error('❌ [GET /api/activity-logs] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถโหลดประวัติการทำงานได้' });
  }
});

/**
 * 2. POST /api/activity-logs
 * บันทึกประวัติการทำงานของ Admin ลงฐานข้อมูล
 */
activityLogsRouter.post('/', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const parsed = createLogSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'ข้อมูลประวัติการทำงานไม่ถูกต้อง' });
    }

    const data = parsed.data;
    const saved = await prisma.activityLog.create({
      data: {
        adminId: req.user.id,
        adminName: req.user.name || 'ทีมงาน Living Wealth 365',
        adminEmail: req.user.email || 'admin@livingwealth365.com',
        actionType: data.actionType,
        entityType: data.entityType,
        targetTitle: data.targetTitle || 'รายการในระบบ',
        details: data.details || '',
        securityPin: data.securityPin || 'N/A',
      },
    });

    return res.status(201).json({ log: formatLog(saved) });
  } catch (error) {
    console.error('❌ [POST /api/activity-logs] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถบันทึกประวัติการทำงานได้' });
  }
});

/**
 * 3. DELETE /api/activity-logs
 * ล้างประวัติการทำงานทั้งหมดในฐานข้อมูล (Admin only)
 */
const PROTECTED_AUDIT_ACTIONS = ['VIEW_PII', 'EXPORT_DATA', 'SUSPEND_USER'];

activityLogsRouter.delete('/', authenticateUser, requireAdmin, async (_req, res) => {
  try {
    await prisma.activityLog.deleteMany({
      where: { actionType: { notIn: PROTECTED_AUDIT_ACTIONS } },
    });
    const remaining = await prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return res.json({
      message: 'ล้างประวัติการทำงานทั่วไปสำเร็จ (คงบันทึกตรวจสอบสิทธิ์ PDPA ไว้ตามกฎหมาย)',
      logs: remaining.map(formatLog),
    });
  } catch (error) {
    console.error('❌ [DELETE /api/activity-logs] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถล้างประวัติการทำงานได้' });
  }
});
