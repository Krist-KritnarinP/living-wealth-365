import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { maskEmail, maskPhone } from '../../lib/security.js';
import { classifyActivityStatus } from './helpers.js';

export const membersListRouter = Router();

const DAY_MS = 24 * 60 * 60 * 1000;

function buildActivityWhere(statusFilter, nowMs) {
  const sevenDaysAgo = new Date(nowMs - 7 * DAY_MS);
  const thirtyDaysAgo = new Date(nowMs - 30 * DAY_MS);

  if (statusFilter === 'ACTIVE') {
    return {
      OR: [
        { lastActiveAt: { gte: sevenDaysAgo } },
        { lastActiveAt: null, lastLoginAt: { gte: sevenDaysAgo } },
      ],
    };
  }
  if (statusFilter === 'WARM') {
    return {
      OR: [
        { lastActiveAt: { gte: thirtyDaysAgo, lt: sevenDaysAgo } },
        { lastActiveAt: null, lastLoginAt: { gte: thirtyDaysAgo, lt: sevenDaysAgo } },
      ],
    };
  }
  if (statusFilter === 'DORMANT') {
    return {
      OR: [
        { lastActiveAt: { lt: thirtyDaysAgo } },
        { lastActiveAt: null, lastLoginAt: { lt: thirtyDaysAgo } },
        { lastActiveAt: null, lastLoginAt: null },
      ],
    };
  }
  return null;
}

/**
 * GET /api/admin/insights/members
 * รายชื่อสมาชิกแบบ DB-Level Pagination (รองรับสมาชิกหลักหมื่นโดยไม่โหลดทั้งหมดเข้า RAM)
 * ปิดบังอีเมลและเบอร์โทรฝั่ง Server เสมอ และค้นหาเฉพาะ non-PII (name/username)
 */
membersListRouter.get('/members', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    const statusFilter = String(req.query.status || 'ALL').toUpperCase();
    const leadFilter = String(req.query.hasLead || 'ALL').toUpperCase();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(5, parseInt(req.query.limit, 10) || 20));
    const nowMs = Date.now();

    const baseWhere = { deletedAt: null, role: 'CUSTOMER' };
    const andFilters = [baseWhere];

    const activityWhere = buildActivityWhere(statusFilter, nowMs);
    if (activityWhere) andFilters.push(activityWhere);

    if (leadFilter === 'WITH_LEAD') {
      andFilters.push({ leads: { some: {} } });
    } else if (leadFilter === 'NO_LEAD') {
      andFilters.push({ leads: { none: {} } });
    }

    if (q) {
      andFilters.push({
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { username: { contains: q, mode: 'insensitive' } },
        ],
      });
    }

    const where = andFilters.length === 1 ? baseWhere : { AND: andFilters };

    const [
      pageUsers,
      total,
      totalCustomers,
      activeCount,
      warmCount,
      consentCount,
      noLeadCount,
    ] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          lastLoginAt: true,
          lastActiveAt: true,
          loginCount: true,
          isSuspended: true,
          lockedUntil: true,
          analyticsConsent: true,
          createdAt: true,
          _count: {
            select: {
              leads: true,
              orders: true,
              retirementPlans: true,
              wishlists: true,
              visitLogs: true,
            },
          },
        },
      }),
      prisma.user.count({ where }),
      prisma.user.count({ where: baseWhere }),
      prisma.user.count({ where: { AND: [baseWhere, buildActivityWhere('ACTIVE', nowMs)] } }),
      prisma.user.count({ where: { AND: [baseWhere, buildActivityWhere('WARM', nowMs)] } }),
      prisma.user.count({ where: { ...baseWhere, analyticsConsent: true } }),
      prisma.user.count({ where: { ...baseWhere, leads: { none: {} } } }),
    ]);

    const nowDate = new Date(nowMs);
    const members = pageUsers.map((u) => ({
      id: u.id,
      username: u.username,
      name: u.name,
      maskedEmail: maskEmail(u.email),
      maskedPhone: maskPhone(u.phone),
      hasPhone: Boolean(u.phone),
      role: u.role,
      lastLoginAt: u.lastLoginAt,
      lastActiveAt: u.lastActiveAt,
      loginCount: u.loginCount,
      isSuspended: u.isSuspended,
      isLocked: Boolean(u.lockedUntil && new Date(u.lockedUntil) > nowDate),
      analyticsConsent: u.analyticsConsent,
      createdAt: u.createdAt,
      activityStatus: classifyActivityStatus(u),
      counts: u._count,
    }));

    return res.json({
      members,
      summary: {
        totalCustomers,
        activeCount,
        warmCount,
        dormantCount: Math.max(0, totalCustomers - activeCount - warmCount),
        consentCount,
        noLeadCount,
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error('[Admin Members List Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถโหลดรายชื่อสมาชิกได้' });
  }
});
