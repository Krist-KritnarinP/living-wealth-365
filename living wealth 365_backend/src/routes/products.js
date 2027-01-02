import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticateUser, requireAdmin, optionalUser } from '../middleware/auth.js';
import { deleteR2Urls, extractR2Key } from '../lib/r2.js';
import { isValidMediaUrl } from '../lib/validators.js';

export const productsRouter = Router();

const VALID_ASPECTS = ['SCIENCE', 'HISTORY', 'CULTURE', 'CHAKRA_ENERGY', 'PERSONAL_EXP'];

const rawProductFields = {
  name: z.string().trim().min(1, 'กรุณาระบุชื่อสินค้า').max(200),
  category: z.string().trim().max(100),
  price: z.preprocess(
    (v) => {
      if (v === null || v === undefined) return null;
      if (typeof v === 'string') return v.trim() === '' ? null : Number(v.trim());
      return typeof v === 'number' ? v : NaN;
    },
    z.number({ error: 'กรุณาระบุราคาเป็นตัวเลขที่ถูกต้อง' }).min(0, 'ราคาต้องไม่ติดลบ').max(99999999.99, 'ราคาเกินขีดจำกัดของระบบ').nullable()
  ),
  description: z.string().trim().max(5000),
  imageUrl: z.string().trim().max(2048).refine(isValidMediaUrl, 'URL รูปภาพต้องขึ้นต้นด้วย http://, https:// หรือ /').nullable(),
  stoneType: z.string().trim().max(100).nullable(),
  dayOfWeek: z.string().trim().max(50).nullable(),
  aspect: z.enum(VALID_ASPECTS, { error: 'ค่า aspect ไม่ถูกต้อง' }),
  chakra: z.string().trim().max(100).nullable(),
  mineralFormula: z.string().trim().max(200).nullable(),
  isCurated: z.boolean(),
  isActive: z.boolean(),
  stock: z.coerce.number().int().min(0).max(100000),
};

export const createProductSchema = z
  .object({
    ...rawProductFields,
    category: rawProductFields.category.optional().default('แร่ธาตุและคริสตัล'),
    price: rawProductFields.price.optional(),
    description: rawProductFields.description.optional().default(''),
    imageUrl: rawProductFields.imageUrl.optional(),
    stoneType: rawProductFields.stoneType.optional(),
    dayOfWeek: rawProductFields.dayOfWeek.optional(),
    aspect: rawProductFields.aspect.optional().default('CHAKRA_ENERGY'),
    chakra: rawProductFields.chakra.optional(),
    mineralFormula: rawProductFields.mineralFormula.optional(),
    isCurated: rawProductFields.isCurated.optional().default(true),
    isActive: rawProductFields.isActive.optional().default(true),
    stock: rawProductFields.stock.optional().default(10),
  })
  .superRefine((data, ctx) => {
    if (data.isActive && (!data.description || data.description.trim().length < 1)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['description'],
        message: 'กรุณาระบุรายละเอียดสินค้าก่อนเผยแพร่ (หรือกด "บันทึกร่าง" แทน)',
      });
    }
  });

export const updateProductSchema = z
  .object(rawProductFields)
  .partial()
  .superRefine((data, ctx) => {
    if (data.isActive === true && data.description !== undefined && data.description.trim().length < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['description'],
        message: 'กรุณาระบุรายละเอียดสินค้าก่อนเผยแพร่ (หรือกด "บันทึกร่าง" แทน)',
      });
    }
  });

/**
 * 1. GET /api/products
 * ดึงรายการสินค้าสายมู / หินมงคล
 */
productsRouter.get('/', optionalUser, async (req, res) => {
  try {
    const isAdmin = req.user?.role === 'ADMIN';
    const { aspect, chakra, category } = req.query;

    if (aspect && !VALID_ASPECTS.includes(String(aspect))) {
      return res.status(400).json({ error: 'ค่า aspect ไม่ถูกต้อง' });
    }

    const where = {
      ...(isAdmin ? {} : { isActive: true }),
      ...(aspect ? { aspect } : {}),
      ...(chakra ? { chakra } : {}),
      ...(category && category !== 'ทั้งหมด' ? { category } : {}),
    };

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    // For Admin: enrich each product with DB-aggregated live inventory stats (constant memory via groupBy)
    if (isAdmin && products.length > 0) {
      const productIds = products.map((p) => p.id);
      const [cartGroups, reservedGroups, soldGroups, returnedGroups, cancelledGroups] = await Promise.all([
        prisma.cartItem.groupBy({
          by: ['productId'],
          where: { productId: { in: productIds } },
          _sum: { quantity: true },
        }),
        ...['RESERVED', 'SOLD', 'RETURNED', 'CANCELLED'].map((status) =>
          prisma.orderItem.groupBy({
            by: ['productId'],
            where: { productId: { in: productIds }, order: { status } },
            _sum: { quantity: true },
          })
        ),
      ]);

      const statsMap = new Map();
      const ensure = (pid) => {
        if (!statsMap.has(pid)) {
          statsMap.set(pid, { inCart: 0, reserved: 0, sold: 0, returned: 0, cancelled: 0 });
        }
        return statsMap.get(pid);
      };

      for (const cg of cartGroups) ensure(cg.productId).inCart = cg._sum.quantity || 0;
      for (const g of reservedGroups) if (g.productId) ensure(g.productId).reserved = g._sum.quantity || 0;
      for (const g of soldGroups) if (g.productId) ensure(g.productId).sold = g._sum.quantity || 0;
      for (const g of returnedGroups) if (g.productId) ensure(g.productId).returned = g._sum.quantity || 0;
      for (const g of cancelledGroups) if (g.productId) ensure(g.productId).cancelled = g._sum.quantity || 0;

      const enriched = products.map((p) => ({
        ...p,
        inventoryStats: statsMap.get(p.id) || { inCart: 0, reserved: 0, sold: 0, returned: 0, cancelled: 0 },
      }));
      res.setHeader('Cache-Control', 'private, no-store');
      return res.json({ products: enriched });
    }

    if (!req.user) {
      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    } else {
      res.setHeader('Cache-Control', 'private, no-store');
    }
    res.json({ products });
  } catch (error) {
    console.error('[Get Products Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลสินค้าได้' });
  }
});

/**
 * 2. GET /api/products/:id
 * ดึงรายละเอียดสินค้าเดี่ยว (ตรวจเช็ก isActive สำหรับบุคคลทั่วไป)
 */
productsRouter.get('/:id', optionalUser, async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product || (!product.isActive && req.user?.role !== 'ADMIN')) {
      return res.status(404).json({ error: 'ไม่พบสินค้าที่ต้องการ' });
    }
    if (!req.user) {
      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    } else {
      res.setHeader('Cache-Control', 'private, no-store');
    }
    res.json({ product });
  } catch (error) {
    console.error('[Get Product Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลสินค้าได้' });
  }
});

/**
 * 3. POST /api/products
 * สร้างสินค้าใหม่ (สำหรับ Admin)
 */
productsRouter.post('/', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const parsed = createProductSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลสินค้าไม่ถูกต้อง' });
    }

    const data = parsed.data;
    const newProduct = await prisma.product.create({
      data: {
        name: data.name,
        category: data.category,
        price: data.price ?? null,
        description: data.description,
        imageUrl: data.imageUrl || null,
        stoneType: data.stoneType ?? null,
        dayOfWeek: data.dayOfWeek ?? null,
        aspect: data.aspect,
        chakra: data.chakra ?? null,
        mineralFormula: data.mineralFormula ?? null,
        isCurated: data.isCurated,
        isActive: data.isActive,
        stock: data.stock,
      },
    });

    res.status(201).json({ message: 'สร้างข้อมูลแร่ธาตุสำเร็จ', product: newProduct });
  } catch (error) {
    console.error('[Create Product Error]:', error);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการสร้างสินค้า' });
  }
});

/**
 * 4. PATCH /api/products/:id
 * อัปเดตสินค้า (สำหรับ Admin)
 */
productsRouter.patch('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = updateProductSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลอัปเดตไม่ถูกต้อง' });
    }

    const data = parsed.data;
    const existing = await prisma.product.findUnique({
      where: { id },
      select: { description: true, isActive: true, imageUrl: true },
    });
    if (!existing) {
      return res.status(404).json({ error: 'ไม่พบสินค้าที่ต้องการแก้ไข' });
    }

    const nextIsActive = data.isActive ?? existing.isActive;
    const nextDescription = data.description !== undefined ? data.description : existing.description;
    if (nextIsActive && (!nextDescription || nextDescription.trim().length < 1)) {
      return res.status(400).json({ error: 'กรุณาระบุรายละเอียดสินค้าก่อนเผยแพร่ (หรือกด "บันทึกร่าง" แทน)' });
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.price !== undefined ? { price: data.price } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl || null } : {}),
        ...(data.stoneType !== undefined ? { stoneType: data.stoneType } : {}),
        ...(data.dayOfWeek !== undefined ? { dayOfWeek: data.dayOfWeek } : {}),
        ...(data.aspect !== undefined ? { aspect: data.aspect } : {}),
        ...(data.chakra !== undefined ? { chakra: data.chakra } : {}),
        ...(data.mineralFormula !== undefined ? { mineralFormula: data.mineralFormula } : {}),
        ...(data.isCurated !== undefined ? { isCurated: data.isCurated } : {}),
        ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        ...(data.stock !== undefined ? { stock: data.stock } : {}),
      },
    });

    // Clean up replaced/cleared R2 object (compare keys so #lwframe-only edits never delete)
    if (
      data.imageUrl !== undefined &&
      existing.imageUrl &&
      extractR2Key(existing.imageUrl) !== extractR2Key(updatedProduct.imageUrl)
    ) {
      await deleteR2Urls([existing.imageUrl]);
    }

    res.json({ message: 'อัปเดตข้อมูลสำเร็จ', product: updatedProduct });
  } catch (error) {
    if (error?.code === 'P2025') {
      return res.status(404).json({ error: 'ไม่พบสินค้าที่ต้องการแก้ไข' });
    }
    console.error('[Update Product Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถอัปเดตสินค้าได้' });
  }
});

/**
 * 5. DELETE /api/products/:id
 * ลบสินค้า (สำหรับ Admin)
 */
productsRouter.delete('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await prisma.product.delete({ where: { id } });
    await deleteR2Urls([deleted.imageUrl]);
    res.json({ message: 'ลบสินค้าเรียบร้อยแล้ว' });
  } catch (error) {
    if (error?.code === 'P2025') {
      return res.status(404).json({ error: 'ไม่พบสินค้าที่ต้องการลบ' });
    }
    console.error('[Delete Product Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถลบสินค้าได้' });
  }
});
