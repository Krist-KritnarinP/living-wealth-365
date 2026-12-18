import { Router } from "express";
import { prisma } from "../../lib/prisma.js";
import { maskEmail } from "../../lib/security.js";

export const securityRouter = Router();

/**
 * 6. GET /api/admin/insights/security-logs
 * ศูนย์ตรวจสอบความปลอดภัย (Auth Logs + Brute-Force + Admin PII Access Audit)
 */
securityRouter.get('/security-logs', async (_req, res) => {
  try {
    const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const now = new Date();

    const [
      authLogs,
      failed24h,
      lockouts24h,
      currentlyLockedUsers,
      suspendedUsers,
      piiAccessLogs,
    ] = await Promise.all([
      prisma.authEventLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 100,
        include: {
          user: { select: { name: true, role: true } },
        },
      }),
      prisma.authEventLog.count({
        where: { eventType: 'LOGIN_FAILED', createdAt: { gte: last24h } },
      }),
      prisma.authEventLog.count({
        where: { eventType: 'LOCKOUT', createdAt: { gte: last24h } },
      }),
      prisma.user.count({ where: { lockedUntil: { gt: now }, deletedAt: null } }),
      prisma.user.count({ where: { isSuspended: true, deletedAt: null } }),
      prisma.activityLog.findMany({
        where: { actionType: { in: ['VIEW_PII', 'EXPORT_DATA', 'SUSPEND_USER'] } },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
    ]);

    return res.json({
      summary: {
        failedLogins24h: failed24h,
        lockouts24h,
        currentlyLockedUsers,
        suspendedUsers,
      },
      authLogs: authLogs.map((l) => ({
        id: l.id,
        eventType: l.eventType,
        identifier: maskEmail(l.identifier.includes('@') ? l.identifier : `${l.identifier}@user`),
        userName: l.user?.name || null,
        ipHash: l.ipHash,
        deviceType: l.deviceType,
        browser: l.browser,
        createdAt: l.createdAt,
      })),
      piiAccessLogs: piiAccessLogs.map((a) => ({
        id: a.id,
        adminName: a.adminName,
        actionType: a.actionType,
        targetTitle: a.targetTitle,
        details: a.details,
        createdAt: a.createdAt,
      })),
    });
  } catch (error) {
    console.error('[Security Logs Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถโหลดบันทึกความปลอดภัยได้' });
  }
});
