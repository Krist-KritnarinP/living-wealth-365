import { Router } from "express";
import { prisma } from "../../lib/prisma.js";
import { sensitiveActionLimiter } from "../../middleware/rateLimiter.js";
import { getBangkokDateKey, maybePruneExpiredData } from "../../lib/security.js";
import { RANGE_DAYS, getDateWindowKeys, mergeJsonCounters, escapeCsvCell } from "./helpers.js";

export const overviewRouter = Router();

/**
 * 1. GET /api/admin/insights/overview?range=30d
 * ข้อมูลภาพรวมแบบ Anonymous 100% (ไม่มีชื่อ อีเมล หรือเบอร์โทรลูกค้าแม้แต่ตัวเดียว)
 */
overviewRouter.get('/overview', async (req, res) => {
  try {
    maybePruneExpiredData(prisma);

    const rangeKey = RANGE_DAYS[req.query.range] ? req.query.range : '30d';
    const days = RANGE_DAYS[rangeKey];
    const dateKeys = getDateWindowKeys(days);
    const startKey = dateKeys[0];
    const startDate = new Date(`${startKey}T00:00:00+07:00`);

    // ช่วงก่อนหน้าเพื่อเปรียบเทียบ % การเติบโต
    const prevStartDate = new Date(startDate.getTime() - days * 24 * 60 * 60 * 1000);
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
    // Note: retirementPlanSubmission also creates a linked Lead row, so leadsInRange already includes retirement plan requests
    const leadConversionRate =
      baselineVisitors > 0 ? Number(((leadsInRange / baselineVisitors) * 100).toFixed(1)) : 0;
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
      { step: 'ส่ง Lead / แผนเกษียณ / จองสินค้า', value: leadsInRange + ordersInRange },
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
 * 7. GET /api/admin/insights/export-board-csv?range=30d
 * Export รายงานแบบ Board-Safe (Anonymous 100% — ไม่มี PII แม้แต่ตัวเดียว)
 */
overviewRouter.get('/export-board-csv', sensitiveActionLimiter, async (req, res) => {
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

