import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticateUser, requireAdmin, optionalUser } from '../middleware/auth.js';

import { deleteR2Urls, extractR2Key } from '../lib/r2.js';
import { isValidMediaUrl } from '../lib/validators.js';

export const insurancePlansRouter = Router();

const infographicKpiSchema = z.object({
  label: z.string().trim().max(200).optional().default(''),
  value: z.string().trim().max(300).optional().default(''),
  hint: z.string().trim().max(400).optional().default(''),
});

const infographicStepSchema = z.object({
  step: z.string().trim().max(20).optional().default('01'),
  title: z.string().trim().max(250).optional().default(''),
  desc: z.string().trim().max(1000).optional().default(''),
});

const strictScoreSchema = z.preprocess((v) => {
  if (v === undefined) return undefined;
  if (typeof v === 'number') return v;
  if (typeof v === 'string' && v.trim() !== '') return Number(v);
  return Number.NaN;
}, z.number().finite().min(0).max(100).optional());

const infographicJsonSchema = z
  .object({
    planBadge: z.string().trim().max(250).optional(),
    taxDeductionMax: z.string().trim().max(250).optional(),
    entryAge: z.string().trim().max(250).optional(),
    coverageDuration: z.string().trim().max(250).optional(),
    keyMechanism: z.string().trim().max(600).optional(),
    kpis: z.array(infographicKpiSchema).max(6).optional(),
    flowSteps: z.array(infographicStepSchema).max(6).optional(),
    scores: z
      .object({
        medicalShield: strictScoreSchema,
        criticalIllness: strictScoreSchema,
        legacyProtection: strictScoreSchema,
        wealthTaxReturn: strictScoreSchema,
      })
      .optional(),
    personaTags: z.array(z.string().trim().max(400)).max(16).optional(),
  })
  .nullable()
  .optional();

const rawInsurancePlanFields = {
  type: z.string().trim().min(1, 'กรุณาระบุประเภทแผน').max(50),
  category: z.string().trim().min(1, 'กรุณาระบุหมวดหมู่').max(50),
  categoryName: z.string().trim().max(150),
  name: z.string().trim().min(2, 'กรุณาระบุชื่อแผนอย่างน้อย 2 ตัวอักษร').max(200),
  slug: z.string().trim().max(200),
  tagline: z.string().trim().max(500).nullable(),
  coverageAmount: z.string().trim().max(400).nullable(),
  startingPrice: z.string().trim().max(300).nullable(),
  features: z.union([z.string(), z.array(z.unknown()), z.record(z.string(), z.unknown())]),
  recommendedFor: z.string().trim().max(1000).nullable(),
  description: z.string().trim().max(5000),
  imageUrl: z.string().trim().max(2048).refine(isValidMediaUrl, 'URL รูปภาพต้องขึ้นต้นด้วย http://, https:// หรือ /').nullable(),
  brochureUrl: z.string().trim().max(2048).refine(isValidMediaUrl, 'URL โบรชัวร์ต้องขึ้นต้นด้วย http://, https:// หรือ /').nullable(),
  infographicJson: infographicJsonSchema,
  isActive: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(10000),
};

const createInsurancePlanSchema = z.object({
  ...rawInsurancePlanFields,
  categoryName: rawInsurancePlanFields.categoryName.optional().default('ประกันภัยและการเงิน'),
  slug: rawInsurancePlanFields.slug.optional(),
  tagline: rawInsurancePlanFields.tagline.optional(),
  coverageAmount: rawInsurancePlanFields.coverageAmount.optional(),
  startingPrice: rawInsurancePlanFields.startingPrice.optional(),
  features: rawInsurancePlanFields.features.optional(),
  recommendedFor: rawInsurancePlanFields.recommendedFor.optional(),
  description: rawInsurancePlanFields.description.optional().default(''),
  imageUrl: rawInsurancePlanFields.imageUrl.optional(),
  brochureUrl: rawInsurancePlanFields.brochureUrl.optional(),
  isActive: rawInsurancePlanFields.isActive.optional().default(true),
  sortOrder: rawInsurancePlanFields.sortOrder.optional().default(0),
});

const updateInsurancePlanSchema = z.object(rawInsurancePlanFields).partial();

/**
 * 1. GET /api/insurance-plans
 * ดึงรายการแผนประกันภัย (Public เห็นเฉพาะที่ isActive: true, Admin เห็นทั้งหมด)
 */
insurancePlansRouter.get('/', optionalUser, async (req, res) => {
  try {
    const { type, category } = req.query;
    const isAdmin = req.user?.role === 'ADMIN';

    const whereClause = {
      ...(isAdmin ? {} : { isActive: true }),
      ...(type ? { type: String(Array.isArray(type) ? type[0] : type).toUpperCase() } : {}),
      ...(category ? { category: String(Array.isArray(category) ? category[0] : category).toUpperCase() } : {}),
    };

    const plans = await prisma.insurancePlan.findMany({
      where: whereClause,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });

    if (!req.user) {
      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    } else {
      res.setHeader('Cache-Control', 'private, no-store');
    }
    res.json({ plans });
  } catch (error) {
    console.error('[Get Insurance Plans Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลแผนประกันได้' });
  }
});

/**
 * 2. GET /api/insurance-plans/:slug
 * ดึงข้อมูลแผนประกันเดี่ยวตาม Slug หรือ ID
 */
insurancePlansRouter.get('/:slug', optionalUser, async (req, res) => {
  try {
    const { slug } = req.params;
    const plan = await prisma.insurancePlan.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
      },
    });

    if (!plan) {
      return res.status(404).json({ error: 'ไม่พบแผนประกันที่ต้องการ' });
    }

    if (!plan.isActive && req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'แผนประกันนี้ยังไม่เปิดให้บริการ' });
    }

    if (!req.user) {
      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    } else {
      res.setHeader('Cache-Control', 'private, no-store');
    }
    res.json({ plan });
  } catch (error) {
    console.error('[Get Insurance Plan Detail Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลแผนประกันได้' });
  }
});

/**
 * 3. POST /api/insurance-plans
 * สร้างแผนประกันใหม่ (สำหรับ Admin)
 */
insurancePlansRouter.post('/', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const parsed = createInsurancePlanSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลแผนประกันไม่ถูกต้อง' });
    }

    const data = parsed.data;
    let planSlug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9ก-๙]+/g, '-').replace(/^-|-$/g, '');
    if (!planSlug) planSlug = `plan-${Date.now()}`;

    const existing = await prisma.insurancePlan.findUnique({ where: { slug: planSlug } });
    if (existing) {
      planSlug = `${planSlug}-${Date.now().toString().slice(-4)}`;
    }

    const formattedFeatures =
      typeof data.features === 'string'
        ? data.features
        : JSON.stringify(data.features || []);

    const newPlan = await prisma.insurancePlan.create({
      data: {
        type: data.type.toUpperCase(),
        category: data.category.toUpperCase(),
        categoryName: data.categoryName,
        name: data.name,
        slug: planSlug,
        tagline: data.tagline ?? null,
        coverageAmount: data.coverageAmount ?? null,
        startingPrice: data.startingPrice ?? null,
        features: formattedFeatures,
        recommendedFor: data.recommendedFor ?? null,
        description: data.description,
        imageUrl: data.imageUrl || null,
        brochureUrl: data.brochureUrl || null,
        infographicJson: data.infographicJson ?? Prisma.DbNull,
        isActive: data.isActive,
        sortOrder: data.sortOrder,
      },
    });

    res.status(201).json({ message: 'สร้างแผนประกันสำเร็จ', plan: newPlan });
  } catch (error) {
    console.error('[Create Insurance Plan Error]:', error);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการสร้างแผนประกัน' });
  }
});

/**
 * 4. PATCH /api/insurance-plans/:id
 * อัปเดตแผนประกัน (สำหรับ Admin)
 */
insurancePlansRouter.patch('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = updateInsurancePlanSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลอัปเดตไม่ถูกต้อง' });
    }

    const data = parsed.data;
    let planSlug;
    if (typeof data.slug === 'string' && data.slug.trim().length > 0) {
      planSlug = data.slug.trim().toLowerCase().replace(/[^a-z0-9ก-๙]+/g, '-').replace(/^-|-$/g, '');
      if (planSlug) {
        const existing = await prisma.insurancePlan.findUnique({ where: { slug: planSlug } });
        if (existing && existing.id !== id) {
          planSlug = `${planSlug}-${Date.now().toString().slice(-4)}`;
        }
      } else {
        planSlug = undefined;
      }
    }

    const formattedFeatures =
      data.features !== undefined
        ? typeof data.features === 'string'
          ? data.features
          : JSON.stringify(data.features)
        : undefined;

    const existingMedia = await prisma.insurancePlan.findUnique({
      where: { id },
      select: { imageUrl: true, brochureUrl: true },
    });
    if (!existingMedia) {
      return res.status(404).json({ error: 'ไม่พบแผนประกันที่ต้องการแก้ไข' });
    }

    const updatedPlan = await prisma.insurancePlan.update({
      where: { id },
      data: {
        ...(data.type !== undefined ? { type: data.type.toUpperCase() } : {}),
        ...(data.category !== undefined ? { category: data.category.toUpperCase() } : {}),
        ...(data.categoryName !== undefined ? { categoryName: data.categoryName } : {}),
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(planSlug !== undefined ? { slug: planSlug } : {}),
        ...(data.tagline !== undefined ? { tagline: data.tagline } : {}),
        ...(data.coverageAmount !== undefined ? { coverageAmount: data.coverageAmount } : {}),
        ...(data.startingPrice !== undefined ? { startingPrice: data.startingPrice } : {}),
        ...(formattedFeatures !== undefined ? { features: formattedFeatures } : {}),
        ...(data.recommendedFor !== undefined ? { recommendedFor: data.recommendedFor } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl || null } : {}),
        ...(data.brochureUrl !== undefined ? { brochureUrl: data.brochureUrl || null } : {}),
        ...(data.infographicJson !== undefined
          ? { infographicJson: data.infographicJson === null ? Prisma.DbNull : data.infographicJson }
          : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      },
    });

    // Clean up replaced/cleared R2 objects (compare keys so #lwframe-only edits never delete)
    const staleUrls = [];
    if (
      data.imageUrl !== undefined &&
      existingMedia.imageUrl &&
      extractR2Key(existingMedia.imageUrl) !== extractR2Key(updatedPlan.imageUrl)
    ) {
      staleUrls.push(existingMedia.imageUrl);
    }
    if (
      data.brochureUrl !== undefined &&
      existingMedia.brochureUrl &&
      extractR2Key(existingMedia.brochureUrl) !== extractR2Key(updatedPlan.brochureUrl)
    ) {
      staleUrls.push(existingMedia.brochureUrl);
    }
    if (staleUrls.length > 0) {
      await deleteR2Urls(staleUrls);
    }

    res.json({ message: 'อัปเดตแผนประกันสำเร็จ', plan: updatedPlan });
  } catch (error) {
    if (error?.code === 'P2025') {
      return res.status(404).json({ error: 'ไม่พบแผนประกันที่ต้องการแก้ไข' });
    }
    console.error('[Update Insurance Plan Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถอัปเดตแผนประกันได้' });
  }
});

/**
 * 5. DELETE /api/insurance-plans/:id
 * ลบแผนประกัน (สำหรับ Admin)
 */
insurancePlansRouter.delete('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await prisma.insurancePlan.delete({ where: { id } });
    await deleteR2Urls([deleted.imageUrl, deleted.brochureUrl]);
    res.json({ message: 'ลบแผนประกันเรียบร้อยแล้ว' });
  } catch (error) {
    if (error?.code === 'P2025') {
      return res.status(404).json({ error: 'ไม่พบแผนประกันที่ต้องการลบ' });
    }
    console.error('[Delete Insurance Plan Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถลบแผนประกันได้' });
  }
});
