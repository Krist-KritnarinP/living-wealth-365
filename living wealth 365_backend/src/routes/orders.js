import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticateUser, requireAdmin } from '../middleware/auth.js';
import { leadLimiter } from '../middleware/rateLimiter.js';
import { encrypt, decrypt } from '../lib/crypto.js';
import { getBangkokDateKey } from '../lib/security.js';

export const ordersRouter = Router();

const createOrderSchema = z.object({
  customerName: z.string().trim().min(1, 'กรุณาระบุชื่อผู้สั่งซื้อ').max(150),
  customerPhone: z.string().trim().min(6, 'กรุณาระบุเบอร์โทรศัพท์ติดต่อ').max(50),
  notes: z.string().trim().max(2000).optional().default(''),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(99),
      })
    )
    .min(1, 'กรุณาเลือกสินค้าอย่างน้อย 1 รายการ')
    .max(50),
});

const updateStatusSchema = z.object({
  status: z.enum(['RESERVED', 'SOLD', 'CANCELLED', 'RETURNED']),
  notes: z.string().trim().max(2000).optional(),
});

export function generateOrderCode() {
  const datePart = getBangkokDateKey().replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `LW365-${datePart}-${randPart}`;
}

function serializeOrder(order) {
  return {
    ...order,
    customerPhone: decrypt(order.customerPhone),
    notes: order.notes ? decrypt(order.notes) : null,
    totalAmount: Number(order.totalAmount || 0),
    items: (order.items || []).map((item) => ({
      ...item,
      unitPrice: Number(item.unitPrice || 0),
    })),
  };
}

const HOLDS_STOCK = new Set(['RESERVED', 'SOLD']);

/**
 * 1. POST /api/orders
 * สร้างคำสั่งซื้อ/การจองสินค้า (ตัดสต็อกแบบ Atomic transaction + ล้างตะกร้าอัตโนมัติ)
 */
ordersRouter.post('/', leadLimiter, authenticateUser, async (req, res) => {
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลคำสั่งซื้อไม่ถูกต้อง' });
    }

    const { customerName, customerPhone, notes, items } = parsed.data;

    // Aggregate duplicate productIds safely and sort to avoid multi-row PostgreSQL lock deadlocks
    const qtyByProduct = new Map();
    for (const item of items) {
      qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) || 0) + item.quantity);
    }
    const sortedEntries = [...qtyByProduct.entries()].sort(([a], [b]) => a.localeCompare(b));

    const createdOrder = await prisma.$transaction(async (tx) => {
      const productIds = sortedEntries.map(([id]) => id);
      const products = await tx.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, name: true, price: true, stock: true, isActive: true },
      });
      const productMap = new Map(products.map((p) => [p.id, p]));

      const orderItemsData = [];
      let totalAmount = 0;

      for (const [productId, quantity] of sortedEntries) {
        const product = productMap.get(productId);
        if (!product || !product.isActive) {
          throw Object.assign(new Error('มีสินค้าบางรายการไม่พร้อมจำหน่ายแล้ว'), { statusCode: 400 });
        }

        const unitPrice = Number(product.price);
        if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
          throw Object.assign(
            new Error(`สินค้า "${product.name}" ยังไม่กำหนดราคาจำหน่าย กรุณาติดต่อทีมงาน`),
            { statusCode: 400 }
          );
        }

        // Atomic conditional decrement to prevent overselling and mid-checkout deactivation races
        const updated = await tx.product.updateMany({
          where: { id: productId, isActive: true, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (updated.count === 0) {
          throw Object.assign(
            new Error(`สินค้า "${product.name}" คงเหลือไม่เพียงพอ (เหลือ ${product.stock} ชิ้น)`),
            { statusCode: 409 }
          );
        }

        totalAmount += unitPrice * quantity;
        orderItemsData.push({
          productId: product.id,
          productName: product.name,
          unitPrice,
          quantity,
        });
      }

      const order = await tx.order.create({
        data: {
          orderCode: generateOrderCode(),
          userId: req.user.id,
          customerName,
          customerPhone: encrypt(customerPhone),
          notes: notes ? encrypt(notes) : null,
          totalAmount,
          status: 'RESERVED',
          items: {
            create: orderItemsData,
          },
        },
        include: { items: true },
      });

      await tx.cartItem.deleteMany({
        where: { userId: req.user.id },
      });

      return order;
    });

    // อัปเดตสถิติ Order รายวันนอก transaction เพื่อไม่ให้หน่วงหรือกระทบการจองสต็อก
    const todayKey = getBangkokDateKey();
    prisma.dailyAnalyticsSummary
      .upsert({
        where: { date: todayKey },
        create: { date: todayKey, newOrders: 1 },
        update: { newOrders: { increment: 1 } },
      })
      .catch((err) => console.warn('[Order Analytics Warning]:', err?.message || err));

    return res.status(201).json({
      message: 'บันทึกคำสั่งจองสินค้าและล็อกสต็อกเรียบร้อยแล้ว',
      order: serializeOrder(createdOrder),
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    console.error('❌ [POST /api/orders] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถสร้างคำสั่งซื้อได้ กรุณาลองใหม่อีกครั้ง' });
  }
});

/**
 * 2. GET /api/orders
 * Admin เห็นคำสั่งซื้อทั้งหมด / ลูกค้าเห็นเฉพาะคำสั่งซื้อของตัวเอง
 */
ordersRouter.get('/', authenticateUser, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'ADMIN';
    const { status } = req.query;
    const validStatuses = ['RESERVED', 'SOLD', 'CANCELLED', 'RETURNED'];

    const where = {
      ...(isAdmin ? {} : { userId: req.user.id }),
      ...(status && validStatuses.includes(status) ? { status } : {}),
    };

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: true,
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });

    return res.json({ orders: orders.map(serializeOrder) });
  } catch (error) {
    console.error('❌ [GET /api/orders] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถโหลดรายการคำสั่งซื้อได้' });
  }
});

/**
 * 3. PATCH /api/orders/:id/status
 * Admin เปลี่ยนสถานะคำสั่งซื้อ (RESERVED -> SOLD / CANCELLED / RETURNED) พร้อมคืน/ตัดสต็อกอัตโนมัติ
 */
ordersRouter.patch('/:id/status', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = updateStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'สถานะคำสั่งซื้อไม่ถูกต้อง' });
    }

    const { status: nextStatus, notes } = parsed.data;

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!existing) {
        throw Object.assign(new Error('ไม่พบคำสั่งซื้อที่ต้องการ'), { statusCode: 404 });
      }

      if (existing.status === nextStatus && notes === undefined) {
        return existing;
      }

      // Optimistic lock on current status so concurrent CANCELLED/RETURNED clicks cannot double-restock
      const claimed = await tx.order.updateMany({
        where: { id, status: existing.status },
        data: {
          status: nextStatus,
          ...(notes !== undefined ? { notes: notes ? encrypt(notes) : null } : {}),
        },
      });
      if (claimed.count === 0) {
        throw Object.assign(
          new Error('สถานะคำสั่งซื้อนี้เพิ่งถูกเปลี่ยนแปลง กรุณารีเฟรชและลองใหม่อีกครั้ง'),
          { statusCode: 409 }
        );
      }

      const wasHolding = HOLDS_STOCK.has(existing.status);
      const willHold = HOLDS_STOCK.has(nextStatus);
      const sortedItems = [...existing.items].sort((a, b) =>
        String(a.productId || '').localeCompare(String(b.productId || ''))
      );

      if (wasHolding && !willHold) {
        for (const item of sortedItems) {
          if (!item.productId) continue;
          await tx.product.updateMany({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      } else if (!wasHolding && willHold) {
        for (const item of sortedItems) {
          if (!item.productId) continue;
          const deducted = await tx.product.updateMany({
            where: { id: item.productId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (deducted.count === 0) {
            throw Object.assign(
              new Error(`ไม่สามารถเปลี่ยนสถานะได้ สินค้า "${item.productName}" มีสต็อกไม่เพียงพอ`),
              { statusCode: 409 }
            );
          }
        }
      }

      return tx.order.findUnique({
        where: { id },
        include: {
          items: true,
          user: { select: { id: true, name: true, email: true } },
        },
      });
    });

    return res.json({
      message: 'อัปเดตสถานะคำสั่งซื้อและสต็อกสินค้าเรียบร้อยแล้ว',
      order: serializeOrder(updatedOrder),
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    console.error('❌ [PATCH /api/orders/:id/status] Error:', error);
    return res.status(500).json({ error: 'ไม่สามารถอัปเดตสถานะคำสั่งซื้อได้' });
  }
});
