import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticateUser } from '../middleware/auth.js';

export const cartRouter = Router();

const addItemSchema = z.object({
  productId: z.string().min(1, 'กรุณาระบุรหัสสินค้า'),
  quantity: z.coerce.number().int().min(1).max(99).optional().default(1),
});

const updateItemSchema = z.object({
  quantity: z.coerce.number().int().min(0).max(99),
});

const mergeSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(99),
      })
    )
    .max(50),
});

function formatCartItems(rows) {
  return rows
    .filter((row) => row.product && row.product.isActive)
    .map((row) => ({
      id: row.product.id,
      cartItemId: row.id,
      name: row.product.name,
      price: Number(row.product.price || 0),
      imageUrl: row.product.imageUrl || '',
      category: row.product.category || '',
      stock: row.product.stock,
      quantity: row.quantity,
    }));
}

async function fetchUserCart(userId) {
  const rows = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          price: true,
          imageUrl: true,
          category: true,
          stock: true,
          isActive: true,
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  });
  return formatCartItems(rows);
}

/**
 * 1. GET /api/cart
 * ดึงตะกร้าสินค้าของผู้ใช้ที่ล็อกอิน (ซิงก์ข้ามเครื่อง)
 */
cartRouter.get('/', authenticateUser, async (req, res) => {
  try {
    const items = await fetchUserCart(req.user.id);
    return res.json({ items });
  } catch (error) {
    console.error('❌ [GET /api/cart] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถโหลดข้อมูลตะกร้าสินค้าได้' });
  }
});

/**
 * 2. POST /api/cart/merge
 * รวมตะกร้าของ Guest (localStorage) เข้ากับบัญชีเมื่อผู้ใช้ล็อกอิน
 */
cartRouter.post('/merge', authenticateUser, async (req, res) => {
  try {
    const parsed = mergeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'รูปแบบรายการสินค้าไม่ถูกต้อง' });
    }

    const incoming = parsed.data.items;
    if (incoming.length > 0) {
      const productIds = [...new Set(incoming.map((i) => i.productId))];
      const products = await prisma.product.findMany({
        where: { id: { in: productIds }, isActive: true },
        select: { id: true, stock: true },
      });
      const stockMap = new Map(products.map((p) => [p.id, p.stock]));

      const existingRows = await prisma.cartItem.findMany({
        where: { userId: req.user.id, productId: { in: productIds } },
      });
      const existingMap = new Map(existingRows.map((r) => [r.productId, r.quantity]));

      const mergedQty = new Map();
      for (const item of incoming) {
        const available = stockMap.get(item.productId);
        if (available === undefined || available <= 0) continue;
        const base = mergedQty.has(item.productId)
          ? mergedQty.get(item.productId)
          : existingMap.get(item.productId) || 0;
        const nextQty = Math.min(available, base + item.quantity);
        if (nextQty > 0) mergedQty.set(item.productId, nextQty);
      }

      if (mergedQty.size > 0) {
        await prisma.$transaction(
          [...mergedQty.entries()].map(([productId, quantity]) =>
            prisma.cartItem.upsert({
              where: { userId_productId: { userId: req.user.id, productId } },
              create: { userId: req.user.id, productId, quantity },
              update: { quantity },
            })
          )
        );
      }
    }

    const items = await fetchUserCart(req.user.id);
    return res.json({ items });
  } catch (error) {
    console.error('❌ [POST /api/cart/merge] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถรวมรายการตะกร้าสินค้าได้' });
  }
});

/**
 * 3. POST /api/cart/items
 * เพิ่มสินค้าลงตะกร้า (ตรวจสอบสต็อกคงเหลือ)
 */
cartRouter.post('/items', authenticateUser, async (req, res) => {
  try {
    const parsed = addItemSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลสินค้าไม่ถูกต้อง' });
    }

    const { productId, quantity } = parsed.data;
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true, stock: true, isActive: true },
    });

    if (!product || !product.isActive) {
      return res.status(404).json({ error: 'ไม่พบสินค้าที่ต้องการในระบบ' });
    }
    if (product.stock <= 0) {
      return res.status(400).json({ error: `สินค้า "${product.name}" หมดสต็อกชั่วคราว` });
    }

    const existing = await prisma.cartItem.findUnique({
      where: { userId_productId: { userId: req.user.id, productId } },
    });

    const nextQty = (existing?.quantity || 0) + quantity;
    if (nextQty > product.stock) {
      return res.status(400).json({
        error: `สินค้า "${product.name}" มีคงเหลือเพียง ${product.stock} ชิ้น`,
      });
    }

    await prisma.cartItem.upsert({
      where: { userId_productId: { userId: req.user.id, productId } },
      create: { userId: req.user.id, productId, quantity: nextQty },
      update: { quantity: nextQty },
    });

    const items = await fetchUserCart(req.user.id);
    return res.status(201).json({ items });
  } catch (error) {
    console.error('❌ [POST /api/cart/items] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถเพิ่มสินค้าลงตะกร้าได้' });
  }
});

/**
 * 4. PATCH /api/cart/items/:productId
 * อัปเดตจำนวนสินค้าในตะกร้า (หาก <= 0 จะลบออก)
 */
cartRouter.patch('/items/:productId', authenticateUser, async (req, res) => {
  try {
    const { productId } = req.params;
    const parsed = updateItemSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'จำนวนสินค้าไม่ถูกต้อง' });
    }

    const { quantity } = parsed.data;
    if (quantity <= 0) {
      await prisma.cartItem.deleteMany({
        where: { userId: req.user.id, productId },
      });
      const items = await fetchUserCart(req.user.id);
      return res.json({ items });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, name: true, stock: true, isActive: true },
    });
    if (!product || !product.isActive) {
      await prisma.cartItem.deleteMany({
        where: { userId: req.user.id, productId },
      });
      return res.status(404).json({ error: 'ไม่พบสินค้าที่ต้องการในระบบ' });
    }
    if (quantity > product.stock) {
      return res.status(400).json({
        error: `สินค้า "${product.name}" มีคงเหลือเพียง ${product.stock} ชิ้น`,
      });
    }

    await prisma.cartItem.upsert({
      where: { userId_productId: { userId: req.user.id, productId } },
      create: { userId: req.user.id, productId, quantity },
      update: { quantity },
    });

    const items = await fetchUserCart(req.user.id);
    return res.json({ items });
  } catch (error) {
    console.error('❌ [PATCH /api/cart/items/:productId] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถอัปเดตจำนวนสินค้าได้' });
  }
});

/**
 * 5. DELETE /api/cart/items/:productId
 * ลบสินค้ารายการเดียวออกจากตะกร้า
 */
cartRouter.delete('/items/:productId', authenticateUser, async (req, res) => {
  try {
    const { productId } = req.params;
    await prisma.cartItem.deleteMany({
      where: { userId: req.user.id, productId },
    });
    const items = await fetchUserCart(req.user.id);
    return res.json({ items });
  } catch (error) {
    console.error('❌ [DELETE /api/cart/items/:productId] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถลบสินค้าออกจากตะกร้าได้' });
  }
});

/**
 * 6. DELETE /api/cart
 * ล้างตะกร้าสินค้าทั้งหมดของผู้ใช้
 */
cartRouter.delete('/', authenticateUser, async (req, res) => {
  try {
    await prisma.cartItem.deleteMany({
      where: { userId: req.user.id },
    });
    return res.json({ items: [] });
  } catch (error) {
    console.error('❌ [DELETE /api/cart] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถล้างตะกร้าสินค้าได้' });
  }
});
