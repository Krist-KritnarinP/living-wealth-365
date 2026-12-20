import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticateUser, requireAdmin } from '../middleware/auth.js';

export const siteConfigRouter = Router();

const DEFAULT_CONFIG_KEY = 'default';
const MAX_CONFIG_BYTES = 500_000;
const CACHE_TTL_MS = 60 * 1000;

let cachedConfig = null;
let cachedAt = 0;

function invalidateSiteConfigCache() {
  cachedConfig = null;
  cachedAt = 0;
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * 1. GET /api/site-config
 * ดึงค่าปรับแต่งหน้าเว็บ (Site Customizer & Seasonal Theme) สำหรับผู้เยี่ยมชมทุกเครื่อง
 */
siteConfigRouter.get('/', async (_req, res) => {
  try {
    if (cachedConfig && Date.now() - cachedAt < CACHE_TTL_MS) {
      res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
      return res.json(cachedConfig);
    }

    const record = await prisma.siteConfig.findUnique({
      where: { key: DEFAULT_CONFIG_KEY },
      select: {
        contentJson: true,
        updatedAt: true,
      },
    });

    const payload = {
      content: record?.contentJson ?? null,
      updatedAt: record?.updatedAt ?? null,
    };
    cachedConfig = payload;
    cachedAt = Date.now();

    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=120');
    return res.json(payload);
  } catch (error) {
    console.error('❌ [GET /api/site-config] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถโหลดข้อมูลการตั้งค่าหน้าเว็บได้' });
  }
});

/**
 * 2. PUT /api/site-config
 * บันทึกการตั้งค่าหน้าเว็บกลางลงฐานข้อมูล (เฉพาะ Admin เท่านั้น)
 */
siteConfigRouter.put('/', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { content } = req.body ?? {};

    if (!isPlainObject(content)) {
      return res.status(400).json({ error: 'รูปแบบข้อมูลการตั้งค่าหน้าเว็บไม่ถูกต้อง' });
    }

    const serializedSize = Buffer.byteLength(JSON.stringify(content), 'utf8');
    if (serializedSize > MAX_CONFIG_BYTES) {
      return res.status(413).json({ error: 'ขนาดข้อมูลการตั้งค่าเกินขีดจำกัดที่อนุญาต' });
    }

    const saved = await prisma.siteConfig.upsert({
      where: { key: DEFAULT_CONFIG_KEY },
      create: {
        key: DEFAULT_CONFIG_KEY,
        contentJson: content,
        updatedById: req.user.id,
      },
      update: {
        contentJson: content,
        updatedById: req.user.id,
      },
      select: {
        contentJson: true,
        updatedAt: true,
      },
    });

    invalidateSiteConfigCache();
    return res.json({
      message: 'บันทึกการตั้งค่าหน้าเว็บลงฐานข้อมูลสำเร็จ',
      content: saved.contentJson,
      updatedAt: saved.updatedAt,
    });
  } catch (error) {
    console.error('❌ [PUT /api/site-config] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถบันทึกการตั้งค่าหน้าเว็บได้' });
  }
});

/**
 * 3. DELETE /api/site-config
 * คืนค่าเริ่มต้นหน้าเว็บกลาง (ลบค่าที่ปรับแต่งออกจากฐานข้อมูล — เฉพาะ Admin เท่านั้น)
 */
siteConfigRouter.delete('/', authenticateUser, requireAdmin, async (_req, res) => {
  try {
    await prisma.siteConfig.deleteMany({
      where: { key: DEFAULT_CONFIG_KEY },
    });

    invalidateSiteConfigCache();
    return res.json({
      message: 'คืนค่าเริ่มต้นหน้าเว็บทั้งหมดสำเร็จ',
      content: null,
      updatedAt: null,
    });
  } catch (error) {
    console.error('❌ [DELETE /api/site-config] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถคืนค่าเริ่มต้นหน้าเว็บได้' });
  }
});
