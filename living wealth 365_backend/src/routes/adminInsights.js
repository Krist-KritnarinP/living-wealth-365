import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { authenticateUser, requireAdmin } from '../middleware/auth.js';
import { sensitiveActionLimiter } from '../middleware/rateLimiter.js';
import {
  maskEmail,
  maskPhone,
  decryptField,
  getBangkokDateKey,
  maybePruneExpiredData,
} from '../lib/security.js';

export const adminInsightsRouter = Router();

// ทุกเส้นทางต้องเป็น Admin เท่านั้น
adminInsightsRouter.use(authenticateUser, requireAdmin);

const RANGE_DAYS = {
  today: 1,
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

function getDateWindowKeys(days) {
  const keys = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    keys.push(getBangkokDateKey(d));
  }
  return keys;
}

function classifyActivityStatus(user) {
  const lastTouch = user.lastActiveAt || user.lastLoginAt;
  if (!lastTouch) return 'DORMANT';
  const diffDays = (Date.now() - new Date(lastTouch).getTime()) / (24 * 60 * 60 * 1000);
  if (diffDays <= 7) return 'ACTIVE';
  if (diffDays <= 30) return 'WARM';
  return 'DORMANT';
}

function mergeJsonCounters(target, source) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) return;
  for (const [k, v] of Object.entries(source)) {
    target[k] = (target[k] || 0) + (Number(v) || 0);
  }
}

function escapeCsvCell(val) {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * 1. GET /api/admin/insights/overview?range=30d
 * ข้อมูลภาพรวมแบบ Anonymous 100% (ไม่มีชื่อ อีเมล หรือเบอร์โทรลูกค้าแม้แต่ตัวเดียว)
 */
adminInsightsRouter.get('/overview', async (req, res) => {
  try {
    maybePruneExpiredData(prisma);

    const rangeKey = RANGE_DAYS[req.query.range] ? req.query.range : '30d';
    const days = RANGE_DAYS[rangeKey];
    const dateKeys = getDateWindowKeys(days);
    const startKey = dateKeys[0];
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // ช่วงก่อนหน้าเพื่อเปรียบเทียบ % การเติบโต
    const prevStartDate = new Date(Date.now() - days * 2 * 24 * 60 * 60 * 1000);
    const prevStartKey = getBangkokDateKey(prevStartDate);

    const [
      summaries,
      prevSummaries,
      totalMembers,
      newMembersInRange,
      activeMembers7d,
      leadsInRange,
      ordersInRange,
      retirementPlansInRange,
      consentMembersCount,
      authLogRows,
      visitLogRows,
      dailySummaryRows,
      savedPersonalityCount,
    ] = await Promise.all([
      prisma.dailyAnalyticsSummary.findMany({
        where: { date: { gte: startKey } },
        orderBy: { date: 'asc' },
      }),
      prisma.dailyAnalyticsSummary.findMany({
        where: { date: { gte: prevStartKey, lt: startKey } },
      }),
      prisma.user.count({ where: { role: 'CUSTOMER', deletedAt: null } }),
      prisma.user.count({
        where: { role: 'CUSTOMER', deletedAt: null, createdAt: { gte: startDate } },
      }),
      prisma.user.count({
        where: {
          role: 'CUSTOMER',
          deletedAt: null,
          OR: [
            { lastLoginAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
            { lastActiveAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
          ],
        },
      }),
      prisma.lead.count({ where: { createdAt: { gte: startDate } } }),
      prisma.order.count({ where: { createdAt: { gte: startDate } } }),
      prisma.retirementPlanSubmission.count({ where: { createdAt: { gte: startDate } } }),
      prisma.user.count({ where: { role: 'CUSTOMER', deletedAt: null, analyticsConsent: true } }),
      prisma.authEventLog.count(),
      prisma.memberVisitLog.count(),
      prisma.dailyAnalyticsSummary.count(),
      prisma.personalityAssessment.count({ where: { createdAt: { gte: startDate } } }),
    ]);

    const summaryByDate = new Map(summaries.map((s) => [s.date, s]));

    let totalPageViews = 0;
    let guestVisits = 0;
    let memberVisits = 0;
    let uniqueVisitors = 0;
    let totalDurationSeconds = 0;
    let sessionCount = 0;
    let consentOptInCount = 0;
    let consentTotalCount = 0;
    const pageCounts = {};
    const sourceCounts = {};
    const deviceCounts = {};
    let personalityTotal = 0;
    let personalityFast = 0;
    let personalityDeep = 0;
    const personalityArchetypes = {};

    const dailySeries = dateKeys.map((date) => {
      const row = summaryByDate.get(date);
      if (row) {
        totalPageViews += row.totalPageViews;
        guestVisits += row.guestVisits;
        memberVisits += row.memberVisits;
        uniqueVisitors += row.uniqueVisitors;
        totalDurationSeconds += row.totalDurationSeconds;
        sessionCount += row.sessionCount;
        consentOptInCount += row.consentOptInCount;
        consentTotalCount += row.consentTotalCount;
        mergeJsonCounters(pageCounts, row.pageCountsJson);
        mergeJsonCounters(sourceCounts, row.sourcesJson);
        mergeJsonCounters(deviceCounts, row.devicesJson);
        const pStat = row.personalityStatsJson;
        if (pStat && typeof pStat === 'object') {
          personalityTotal += Number(pStat.total) || 0;
          personalityFast += Number(pStat.fast) || 0;
          personalityDeep += Number(pStat.deep) || 0;
          mergeJsonCounters(personalityArchetypes, pStat.archetypes);
        }
      }
      return {
        date,
        label: date.slice(5), // MM-DD
        pageViews: row?.totalPageViews || 0,
        guestVisits: row?.guestVisits || 0,
        memberVisits: row?.memberVisits || 0,
        newRegistrations: row?.newRegistrations || 0,
        newLeads: row?.newLeads || 0,
      };
    });

    const prevPageViews = prevSummaries.reduce((acc, s) => acc + s.totalPageViews, 0);
    const pageViewsGrowthPct =
      prevPageViews > 0 ? Math.round(((totalPageViews - prevPageViews) / prevPageViews) * 100) : null;

    const totalTrackedVisits = guestVisits + memberVisits;
    const baselineVisitors = Math.max(uniqueVisitors, totalTrackedVisits, totalPageViews > 0 ? 1 : 0);
    const signupConversionRate =
      baselineVisitors > 0 ? Number(((newMembersInRange / baselineVisitors) * 100).toFixed(1)) : 0;
    const leadConversionRate =
      baselineVisitors > 0 ? Number((((leadsInRange + retirementPlansInRange) / baselineVisitors) * 100).toFixed(1)) : 0;
    const avgSessionDurationSeconds =
      sessionCount > 0 ? Math.round(totalDurationSeconds / sessionCount) : 0;
    const consentOptInRate =
      consentTotalCount > 0
        ? Math.round((consentOptInCount / consentTotalCount) * 100)
        : totalMembers > 0
        ? Math.round((consentMembersCount / totalMembers) * 100)
        : 0;

    // หน้ายอดนิยม Top 10
    const topPages = Object.entries(pageCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([path, views]) => ({ path, views }));

    // ช่องทางเข้าเว็บ
    const sources = Object.entries(sourceCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([source, count]) => ({ source, count }));

    // อุปกรณ์
    const devices = Object.entries(deviceCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([device, count]) => ({ device, count }));

    // Conversion Funnel (4 ขั้น)
    const toolAndServiceViews = Object.entries(pageCounts)
      .filter(([p]) =>
        ['/wealth', '/non-life', '/tax', '/tools', '/earth-energy', '/workshops'].some((prefix) =>
          p.startsWith(prefix)
        )
      )
      .reduce((acc, [, v]) => acc + v, 0);

    const funnel = [
      { step: 'เข้าชมเว็บไซต์ (Page Views)', value: totalPageViews },
      { step: 'สำรวจบริการ / เครื่องมือ', value: toolAndServiceViews },
      { step: 'สมัครสมาชิกใหม่', value: newMembersInRange },
      { step: 'ส่ง Lead / แผนเกษียณ / จองสินค้า', value: leadsInRange + retirementPlansInRange + ordersInRange },
    ];

    return res.json({
      range: rangeKey,
      kpis: {
        totalPageViews,
        pageViewsGrowthPct,
        guestVisits,
        memberVisits,
        uniqueVisitors,
        totalMembers,
        newMembersInRange,
        activeMembers7d,
        leadsInRange,
        ordersInRange,
        retirementPlansInRange,
        signupConversionRate,
        leadConversionRate,
        avgSessionDurationSeconds,
        consentOptInRate,
      },
      dailySeries,
      funnel,
      topPages,
      sources,
      devices,
      personalityInsights: {
        totalCompleted: personalityTotal,
        fastCount: personalityFast,
        deepCount: personalityDeep,
        savedMemberCount: savedPersonalityCount,
        topArchetypes: Object.entries(personalityArchetypes)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([archetypeKey, count]) => ({ archetypeKey, count })),
      },
      storageHealth: {
        authEventLogsCount: authLogRows,
        memberVisitLogsCount: visitLogRows,
        dailySummariesCount: dailySummaryRows,
        authRetentionDays: 90,
        visitRetentionDays: 60,
      },
    });
  } catch (error) {
    console.error('[Admin Insights Overview Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถโหลดข้อมูลภาพรวมได้' });
  }
});

/**
 * 2. GET /api/admin/insights/members
 * รายชื่อสมาชิกทั้งหมด — ปิดบังอีเมลและเบอร์โทร (Server-Side PII Masking) เสมอ
 */
adminInsightsRouter.get('/members', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim().toLowerCase();
    const statusFilter = String(req.query.status || 'ALL').toUpperCase();
    const leadFilter = String(req.query.hasLead || 'ALL').toUpperCase();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(5, parseInt(req.query.limit, 10) || 20));

    const users = await prisma.user.findMany({
      where: {
        deletedAt: null,
        role: 'CUSTOMER',
      },
      orderBy: { createdAt: 'desc' },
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
    });

    const enriched = users.map((u) => {
      const activityStatus = classifyActivityStatus(u);
      return {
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
        isLocked: Boolean(u.lockedUntil && new Date(u.lockedUntil) > new Date()),
        analyticsConsent: u.analyticsConsent,
        createdAt: u.createdAt,
        activityStatus,
        counts: u._count,
        // ใช้สำหรับกรองฝั่ง server เท่านั้น (ไม่ส่งกลับให้ client)
        _searchEmail: u.email.toLowerCase(),
        _searchPhone: (decryptField(u.phone) || '').replace(/\D/g, ''),
      };
    });

    const filtered = enriched.filter((m) => {
      if (statusFilter !== 'ALL' && m.activityStatus !== statusFilter) return false;
      if (leadFilter === 'WITH_LEAD' && m.counts.leads === 0) return false;
      if (leadFilter === 'NO_LEAD' && m.counts.leads > 0) return false;
      if (q) {
        const cleanQDigits = q.replace(/\D/g, '');
        const hitName = m.name.toLowerCase().includes(q);
        const hitUser = m.username.toLowerCase().includes(q);
        const hitEmail = m._searchEmail.includes(q);
        const hitPhone = cleanQDigits.length >= 3 && m._searchPhone.includes(cleanQDigits);
        if (!hitName && !hitUser && !hitEmail && !hitPhone) return false;
      }
      return true;
    });

    const total = filtered.length;
    const startIdx = (page - 1) * limit;
    const members = filtered.slice(startIdx, startIdx + limit).map((item) => {
      const { _searchEmail, _searchPhone, ...safeMember } = item;
      void _searchEmail;
      void _searchPhone;
      return safeMember;
    });

    const summary = {
      totalCustomers: enriched.length,
      activeCount: enriched.filter((m) => m.activityStatus === 'ACTIVE').length,
      warmCount: enriched.filter((m) => m.activityStatus === 'WARM').length,
      dormantCount: enriched.filter((m) => m.activityStatus === 'DORMANT').length,
      consentCount: enriched.filter((m) => m.analyticsConsent).length,
      noLeadCount: enriched.filter((m) => m.counts.leads === 0).length,
    };

    return res.json({
      members,
      summary,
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

/**
 * 3. POST /api/admin/insights/members/:id/reveal-pii
 * เปิดดูข้อมูลส่วนตัวเต็ม (อีเมล/เบอร์โทร/วันเกิด) — ต้องยืนยันรหัสผ่าน Admin + บันทึก Audit Log ทันที
 */
adminInsightsRouter.post('/members/:id/reveal-pii', sensitiveActionLimiter, async (req, res) => {
  try {
    const adminPassword = String(req.body?.password || '');
    const reason = String(req.body?.reason || 'ติดต่อดูแลลูกค้า').trim().slice(0, 200);

    if (!adminPassword) {
      return res.status(400).json({ error: 'กรุณากรอกรหัสผ่านผู้ดูแลระบบเพื่อยืนยันสิทธิ์ (Step-Up Auth)' });
    }

    const adminAccount = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!adminAccount) {
      return res.status(401).json({ error: 'ไม่พบบัญชีผู้ดูแลระบบ' });
    }

    const isPasswordOk = await bcrypt.compare(adminPassword, adminAccount.password);
    if (!isPasswordOk) {
      return res.status(403).json({ error: 'รหัสผ่านยืนยันตัวตนไม่ถูกต้อง ปฏิเสธการเปิดดูข้อมูลส่วนตัว' });
    }

    const member = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        birthDate: true,
        deletedAt: true,
      },
    });

    if (!member || member.deletedAt) {
      return res.status(404).json({ error: 'ไม่พบข้อมูลสมาชิก' });
    }

    // บันทึก Immutable Access Audit Log ทุกครั้งที่กดเปิดดู PII
    await prisma.activityLog.create({
      data: {
        adminId: req.user.id,
        adminName: req.user.name || 'ทีมงาน Living Wealth 365',
        adminEmail: req.user.email || 'admin@livingwealth365.com',
        actionType: 'VIEW_PII',
        entityType: 'MEMBER',
        targetTitle: member.name,
        details: `เปิดดูข้อมูลส่วนตัวของสมาชิก (ID: ${member.id.slice(0, 8)}) — เหตุผล: ${reason}`,
        securityPin: 'STEP-UP-PW',
      },
    });

    return res.json({
      memberId: member.id,
      email: member.email,
      phone: decryptField(member.phone) || '—',
      birthDate: member.birthDate,
    });
  } catch (error) {
    console.error('[Reveal PII Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถเปิดดูข้อมูลส่วนตัวได้' });
  }
});

/**
 * 4. PATCH /api/admin/insights/members/:id/suspend
 * ระงับหรือปลดล็อกบัญชีสมาชิก (พร้อมยกเลิก Refresh Token ทั้งหมดเมื่อระงับ)
 */
adminInsightsRouter.patch('/members/:id/suspend', async (req, res) => {
  try {
    if (req.params.id === req.user.id) {
      return res.status(400).json({ error: 'ไม่สามารถระงับบัญชีของตนเองได้' });
    }

    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target || target.deletedAt) {
      return res.status(404).json({ error: 'ไม่พบสมาชิก' });
    }
    if (target.role === 'ADMIN') {
      return res.status(403).json({ error: 'ไม่สามารถระงับบัญชีผู้ดูแลระบบได้' });
    }

    const nextSuspended = typeof req.body?.isSuspended === 'boolean' ? req.body.isSuspended : !target.isSuspended;

    await prisma.user.update({
      where: { id: target.id },
      data: {
        isSuspended: nextSuspended,
        lockedUntil: nextSuspended ? target.lockedUntil : null,
        failedLoginCount: 0,
      },
    });

    if (nextSuspended) {
      await prisma.refreshToken.updateMany({
        where: { userId: target.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    await prisma.activityLog.create({
      data: {
        adminId: req.user.id,
        adminName: req.user.name || 'ทีมงาน Living Wealth 365',
        adminEmail: req.user.email || 'admin@livingwealth365.com',
        actionType: 'SUSPEND_USER',
        entityType: 'MEMBER',
        targetTitle: target.name,
        details: nextSuspended ? 'ระงับการใช้งานบัญชีสมาชิกชั่วคราว' : 'ปลดล็อกบัญชีสมาชิกให้กลับมาใช้งานได้',
        securityPin: 'ADMIN-ACTION',
      },
    });

    return res.json({
      id: target.id,
      isSuspended: nextSuspended,
      message: nextSuspended ? 'ระงับบัญชีสมาชิกเรียบร้อยแล้ว' : 'ปลดล็อกบัญชีสมาชิกเรียบร้อยแล้ว',
    });
  } catch (error) {
    console.error('[Suspend Member Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถเปลี่ยนสถานะบัญชีได้' });
  }
});

/**
 * 5. GET /api/admin/insights/members/:id/timeline
 * วิเคราะห์พฤติกรรมรายบุคคล (User Log Analysis Drawer)
 */
adminInsightsRouter.get('/members/:id/timeline', async (req, res) => {
  try {
    const member = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
        lastLoginAt: true,
        lastActiveAt: true,
        loginCount: true,
        isSuspended: true,
        analyticsConsent: true,
        consentUpdatedAt: true,
        deletedAt: true,
      },
    });

    if (!member || member.deletedAt) {
      return res.status(404).json({ error: 'ไม่พบข้อมูลสมาชิก' });
    }

    const [authEvents, visitLogs, leads, orders, retirementPlans, wishlistCount, cartCount, personalityLogs] = await Promise.all([
      prisma.authEventLog.findMany({
        where: { userId: member.id },
        orderBy: { createdAt: 'desc' },
        take: 25,
      }),
      member.analyticsConsent
        ? prisma.memberVisitLog.findMany({
            where: { userId: member.id },
            orderBy: { visitedAt: 'desc' },
            take: 30,
          })
        : Promise.resolve([]),
      prisma.lead.findMany({
        where: { userId: member.id },
        orderBy: { createdAt: 'desc' },
        take: 15,
        select: { id: true, interest: true, status: true, preferredTime: true, createdAt: true },
      }),
      prisma.order.findMany({
        where: { userId: member.id },
        orderBy: { createdAt: 'desc' },
        take: 15,
        select: { id: true, orderCode: true, status: true, totalAmount: true, createdAt: true },
      }),
      prisma.retirementPlanSubmission.findMany({
        where: { userId: member.id },
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: { id: true, mode: true, monthlyExpense: true, monthlyGap: true, status: true, createdAt: true },
      }),
      prisma.wishlist.count({ where: { userId: member.id } }),
      prisma.cartItem.count({ where: { userId: member.id } }),
      prisma.personalityAssessment.findMany({
        where: { userId: member.id },
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: { id: true, mode: true, archetypeKey: true, createdAt: true },
      }),
    ]);

    // สรุป Interest Signals & เวลารวม
    let totalDurationSeconds = 0;
    const pathCounts = {};
    const toolCounts = {};
    for (const v of visitLogs) {
      totalDurationSeconds += v.durationSeconds || 0;
      const paths = Array.isArray(v.pathsJson) ? v.pathsJson : [];
      for (const p of paths) {
        pathCounts[p] = (pathCounts[p] || 0) + 1;
      }
      const tools = Array.isArray(v.toolsUsedJson) ? v.toolsUsedJson : [];
      for (const t of tools) {
        toolCounts[t] = (toolCounts[t] || 0) + 1;
      }
    }

    const topInterests = Object.entries(pathCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([path, count]) => ({ path, count }));

    const toolsUsed = Object.entries(toolCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([tool, count]) => ({ tool, count }));

    // คำนวณ Engagement Score (0-100)
    const rawScore =
      Math.min(25, (member.loginCount || 0) * 5) +
      Math.min(20, visitLogs.length * 4) +
      Math.min(25, leads.length * 15 + retirementPlans.length * 15) +
      Math.min(20, orders.length * 20) +
      Math.min(10, (wishlistCount + cartCount) * 3);
    const engagementScore = Math.min(100, rawScore);
    const engagementTier = engagementScore >= 65 ? 'HOT' : engagementScore >= 30 ? 'WARM' : 'COLD';

    // รวม Unified Timeline
    const timeline = [
      ...authEvents.map((e) => ({
        id: `auth-${e.id}`,
        category: 'AUTH',
        title:
          e.eventType === 'REGISTER'
            ? 'สมัครสมาชิกใหม่'
            : e.eventType === 'LOGIN_SUCCESS'
            ? 'เข้าสู่ระบบสำเร็จ'
            : e.eventType === 'LOGIN_FAILED'
            ? 'เข้าสู่ระบบไม่สำเร็จ'
            : e.eventType === 'LOCKOUT'
            ? 'ถูกล็อกชั่วคราว (รหัสผิดหลายครั้ง)'
            : e.eventType === 'LOGOUT'
            ? 'ออกจากระบบ'
            : e.eventType,
        detail: `${e.deviceType} • ${e.browser}`,
        timestamp: e.createdAt,
      })),
      ...visitLogs.map((v) => {
        const paths = Array.isArray(v.pathsJson) ? v.pathsJson : [];
        const mins = Math.floor((v.durationSeconds || 0) / 60);
        const secs = (v.durationSeconds || 0) % 60;
        return {
          id: `visit-${v.id}`,
          category: 'VISIT',
          title: `เยี่ยมชม ${paths.length || 1} หน้า (${mins} น. ${secs} วิ.)`,
          detail: paths.slice(0, 5).join(' → ') || '/',
          timestamp: v.visitedAt,
        };
      }),
      ...leads.map((l) => ({
        id: `lead-${l.id}`,
        category: 'CRM',
        title: `ส่งคำขอปรึกษา: ${l.interest}`,
        detail: `สถานะ: ${l.status}${l.preferredTime ? ` • เวลาสะดวก: ${l.preferredTime}` : ''}`,
        timestamp: l.createdAt,
      })),
      ...retirementPlans.map((r) => ({
        id: `retire-${r.id}`,
        category: 'TOOL',
        title: `บันทึกแผนงบประมาณเกษียณ (${r.mode})`,
        detail: `ค่าใช้จ่าย/เดือน ฿${Number(r.monthlyExpense || 0).toLocaleString('th-TH')} • สถานะ: ${r.status}`,
        timestamp: r.createdAt,
      })),
      ...orders.map((o) => ({
        id: `order-${o.id}`,
        category: 'SHOP',
        title: `คำสั่งจองสินค้า #${o.orderCode}`,
        detail: `ยอดรวม ฿${Number(o.totalAmount || 0).toLocaleString('th-TH')} • สถานะ: ${o.status}`,
        timestamp: o.createdAt,
      })),
      ...personalityLogs.map((p) => ({
        id: `personality-${p.id}`,
        category: 'TOOL',
        title: `บันทึกผลประเมินบุคลิกภาพ (${p.mode === 'DEEP' ? 'แบบละเอียด 50 ข้อ' : 'Fast Screen 10 ข้อ'})`,
        detail: `บุคลิกภาพหลัก: ${p.archetypeKey}`,
        timestamp: p.createdAt,
      })),
    ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return res.json({
      member: {
        id: member.id,
        username: member.username,
        name: member.name,
        maskedEmail: maskEmail(member.email),
        maskedPhone: maskPhone(member.phone),
        createdAt: member.createdAt,
        lastLoginAt: member.lastLoginAt,
        lastActiveAt: member.lastActiveAt,
        loginCount: member.loginCount,
        isSuspended: member.isSuspended,
        analyticsConsent: member.analyticsConsent,
        activityStatus: classifyActivityStatus(member),
      },
      insights: {
        totalDurationSeconds,
        visitCount: visitLogs.length,
        leadsCount: leads.length,
        ordersCount: orders.length,
        retirementPlansCount: retirementPlans.length,
        wishlistCount,
        cartCount,
        engagementScore,
        engagementTier,
        topInterests,
        toolsUsed,
        consentNotice: member.analyticsConsent
          ? null
          : 'สมาชิกท่านนี้เลือก "เฉพาะคุกกี้ที่จำเป็น" ตามสิทธิ์ PDPA ระบบจึงไม่เก็บประวัติหน้าเพจที่เปิดดู (แสดงเฉพาะประวัติสมาชิก/Lead/คำสั่งซื้อ)',
      },
      timeline: timeline.slice(0, 60),
    });
  } catch (error) {
    console.error('[Member Timeline Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถโหลดข้อมูลวิเคราะห์รายบุคคลได้' });
  }
});

/**
 * 6. GET /api/admin/insights/security-logs
 * ศูนย์ตรวจสอบความปลอดภัย (Auth Logs + Brute-Force + Admin PII Access Audit)
 */
adminInsightsRouter.get('/security-logs', async (_req, res) => {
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

/**
 * 7. GET /api/admin/insights/export-board-csv?range=30d
 * Export รายงานแบบ Board-Safe (Anonymous 100% — ไม่มี PII แม้แต่ตัวเดียว)
 */
adminInsightsRouter.get('/export-board-csv', sensitiveActionLimiter, async (req, res) => {
  try {
    const rangeKey = RANGE_DAYS[req.query.range] ? req.query.range : '30d';
    const days = RANGE_DAYS[rangeKey];
    const dateKeys = getDateWindowKeys(days);
    const startKey = dateKeys[0];

    const summaries = await prisma.dailyAnalyticsSummary.findMany({
      where: { date: { gte: startKey } },
      orderBy: { date: 'asc' },
    });
    const byDate = new Map(summaries.map((s) => [s.date, s]));

    const header = [
      'Date',
      'TotalPageViews',
      'GuestVisits',
      'MemberVisits',
      'UniqueVisitors',
      'NewRegistrations',
      'NewLeads',
      'NewOrders',
      'AvgSessionSeconds',
    ].join(',');

    const lines = dateKeys.map((date) => {
      const r = byDate.get(date);
      const avgSec = r && r.sessionCount > 0 ? Math.round(r.totalDurationSeconds / r.sessionCount) : 0;
      return [
        date,
        r?.totalPageViews || 0,
        r?.guestVisits || 0,
        r?.memberVisits || 0,
        r?.uniqueVisitors || 0,
        r?.newRegistrations || 0,
        r?.newLeads || 0,
        r?.newOrders || 0,
        avgSec,
      ]
        .map(escapeCsvCell)
        .join(',');
    });

    await prisma.activityLog.create({
      data: {
        adminId: req.user.id,
        adminName: req.user.name || 'ทีมงาน Living Wealth 365',
        adminEmail: req.user.email || 'admin@livingwealth365.com',
        actionType: 'EXPORT_DATA',
        entityType: 'INSIGHTS',
        targetTitle: `Board-Safe CSV (${rangeKey})`,
        details: 'ดาวน์โหลดรายงานสถิติภาพรวมแบบไม่ระบุตัวตน (Anonymized 100%)',
        securityPin: 'BOARD-SAFE',
      },
    });

    const csv = `\uFEFF${header}\n${lines.join('\n')}\n`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="lw365-insights-${rangeKey}-anonymized.csv"`);
    return res.send(csv);
  } catch (error) {
    console.error('[Export Board CSV Error]:', error);
    return res.status(500).json({ error: 'ไม่สามารถส่งออกรายงานได้' });
  }
});
