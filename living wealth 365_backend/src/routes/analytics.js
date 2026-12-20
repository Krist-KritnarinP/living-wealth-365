import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { optionalUser } from '../middleware/auth.js';
import { analyticsLimiter } from '../middleware/rateLimiter.js';
import {
  getBangkokDateKey,
  parseDeviceInfo,
  maybePruneExpiredData,
} from '../lib/security.js';
import { withDateLock } from '../lib/dailySummaryQueue.js';

export const analyticsRouter = Router();

// ป้องกันการเก็บ path แปลกปลอมหรือที่มี PII ปะปนใน query string
function sanitizePath(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return '/';
  const cleaned = rawPath.split('?')[0].split('#')[0].trim();
  if (!cleaned.startsWith('/')) return '/';
  // ไม่เก็บหน้า admin หรือ auth token paths
  if (cleaned.startsWith('/admin')) return null;
  return cleaned.slice(0, 80);
}

function sanitizeSource(rawSource) {
  const s = String(rawSource || 'direct').trim().toLowerCase().slice(0, 40);
  if (!s) return 'direct';
  if (s.includes('google')) return 'google';
  if (s.includes('facebook') || s.includes('fb')) return 'facebook';
  if (s.includes('line')) return 'line';
  if (s.includes('instagram') || s.includes('ig')) return 'instagram';
  if (s.includes('youtube') || s.includes('youtu.be')) return 'youtube';
  if (s.includes('tiktok')) return 'tiktok';
  if (s === 'direct' || s === 'internal') return 'direct';
  return 'referral';
}

const collectSchema = z.object({
  type: z.enum(['PAGE_VIEW', 'VISIT_SUMMARY', 'CONSENT_DECISION']),
  path: z.string().max(200).optional(),
  paths: z.array(z.string().max(120)).max(30).optional(),
  toolsUsed: z.array(z.string().max(60)).max(15).optional(),
  durationSeconds: z.number().int().min(0).max(7200).optional(),
  source: z.string().max(120).optional(),
  isNewToday: z.boolean().optional(),
  consentGranted: z.boolean().optional(),
});

function incrementJsonMap(existing, key, maxKeys = 50) {
  const obj = existing && typeof existing === 'object' && !Array.isArray(existing) ? { ...existing } : {};
  if (!key) return obj;
  if (obj[key] !== undefined || Object.keys(obj).length < maxKeys) {
    obj[key] = (Number(obj[key]) || 0) + 1;
  } else {
    obj.other = (Number(obj.other) || 0) + 1;
  }
  return obj;
}

/**
 * POST /api/analytics/collect
 * โครงสร้าง Lean (<10 MB/ปี):
 * - PAGE_VIEW: Cookieless aggregate (+1 ต่อหน้า/วัน, ไม่เก็บ PII, ไม่ทำ Fingerprinting)
 * - CONSENT_DECISION: นับอัตราการยินยอมคุกกี้ (Anonymous)
 * - VISIT_SUMMARY: รับเฉพาะเมื่อ consentGranted === true (ส่งครั้งเดียวตอนเปลี่ยนหน้า/ปิดแท็บผ่าน sendBeacon)
 */
analyticsRouter.post('/collect', analyticsLimiter, optionalUser, async (req, res) => {
  try {
    // รองรับ navigator.sendBeacon ที่ส่ง Content-Type text/plain
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(204).end();
      }
    }

    const parsed = collectSchema.safeParse(body);
    if (!parsed.success) {
      return res.status(204).end();
    }

    const data = parsed.data;
    const dateKey = getBangkokDateKey();
    const { deviceType } = parseDeviceInfo(req.headers['user-agent']);
    const deviceKey = deviceType.toLowerCase();

    // ไม่นับยอดเข้าชมของ Admin เพื่อไม่ให้ข้อมูลสถิติเพี้ยน
    if (req.user?.role === 'ADMIN') {
      return res.status(204).end();
    }

    if (data.type === 'PAGE_VIEW') {
      const safePath = sanitizePath(data.path);
      if (!safePath) return res.status(204).end();

      await withDateLock(dateKey, async () => {
        const existing = await prisma.dailyAnalyticsSummary.findUnique({ where: { date: dateKey } });
        const pageCounts = incrementJsonMap(existing?.pageCountsJson, safePath, 60);
        const devices = incrementJsonMap(existing?.devicesJson, deviceKey, 10);
        const sources = data.source
          ? incrementJsonMap(existing?.sourcesJson, sanitizeSource(data.source), 20)
          : existing?.sourcesJson || {};

        await prisma.dailyAnalyticsSummary.upsert({
          where: { date: dateKey },
          create: {
            date: dateKey,
            totalPageViews: 1,
            pageCountsJson: pageCounts,
            devicesJson: devices,
            sourcesJson: sources,
          },
          update: {
            totalPageViews: { increment: 1 },
            pageCountsJson: pageCounts,
            devicesJson: devices,
            sourcesJson: sources,
          },
        });
      });
      return res.status(204).end();
    }

    if (data.type === 'CONSENT_DECISION') {
      await prisma.dailyAnalyticsSummary.upsert({
        where: { date: dateKey },
        create: {
          date: dateKey,
          consentTotalCount: 1,
          consentOptInCount: data.consentGranted ? 1 : 0,
        },
        update: {
          consentTotalCount: { increment: 1 },
          ...(data.consentGranted ? { consentOptInCount: { increment: 1 } } : {}),
        },
      });
      return res.status(204).end();
    }

    if (data.type === 'VISIT_SUMMARY') {
      // กฎเหล็ก PDPA: หากไม่ได้กดยอมรับ Analytics Cookie ห้ามบันทึก Session/Member Visit
      if (!data.consentGranted) {
        return res.status(204).end();
      }

      const isMember = Boolean(req.user?.id);
      const duration = Math.min(7200, Math.max(0, Number(data.durationSeconds) || 0));

      await prisma.dailyAnalyticsSummary.upsert({
        where: { date: dateKey },
        create: {
          date: dateKey,
          guestVisits: isMember ? 0 : 1,
          memberVisits: isMember ? 1 : 0,
          uniqueVisitors: data.isNewToday ? 1 : 0,
          totalDurationSeconds: duration,
          sessionCount: 1,
        },
        update: {
          ...(isMember ? { memberVisits: { increment: 1 } } : { guestVisits: { increment: 1 } }),
          ...(data.isNewToday ? { uniqueVisitors: { increment: 1 } } : {}),
          totalDurationSeconds: { increment: duration },
          sessionCount: { increment: 1 },
        },
      });

      // บันทึกรอบการเข้าชมของ Member เฉพาะเมื่อสมาชิกยินยอม (สูงสุด 50 แถว/คน, Auto-Prune 60 วัน)
      if (isMember && req.user.analyticsConsent) {
        const cleanPaths = (data.paths || [])
          .map(sanitizePath)
          .filter(Boolean)
          .slice(0, 20);
        const cleanTools = (data.toolsUsed || [])
          .map((t) => String(t).trim().slice(0, 50))
          .filter(Boolean)
          .slice(0, 10);

        if (cleanPaths.length > 0 || duration >= 5) {
          await Promise.allSettled([
            prisma.memberVisitLog.create({
              data: {
                userId: req.user.id,
                pathsJson: cleanPaths,
                toolsUsedJson: cleanTools,
                durationSeconds: duration,
                deviceType,
              },
            }),
            prisma.user.update({
              where: { id: req.user.id },
              data: { lastActiveAt: new Date() },
            }),
          ]);

          // จำกัดไม่เกิน 50 รอบล่าสุดต่อสมาชิกเพื่อคุมขนาด Supabase Free
          const overflow = await prisma.memberVisitLog.findMany({
            where: { userId: req.user.id },
            orderBy: { visitedAt: 'desc' },
            skip: 50,
            select: { id: true },
          });
          if (overflow.length > 0) {
            await prisma.memberVisitLog.deleteMany({
              where: { id: { in: overflow.map((r) => r.id) } },
            });
          }
        }
      }

      maybePruneExpiredData(prisma);
      return res.status(204).end();
    }

    return res.status(204).end();
  } catch (error) {
    console.warn('[Analytics Collect Notice]:', error.message);
    return res.status(204).end();
  }
});
