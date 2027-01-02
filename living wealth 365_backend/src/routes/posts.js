import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticateUser, requireAdmin, optionalUser } from '../middleware/auth.js';
import { deleteR2Urls, extractR2Key } from '../lib/r2.js';
import { isValidMediaUrl } from '../lib/validators.js';

export const postsRouter = Router();

const VALID_PILLAR_LIST = ['LIFE', 'WEALTH', 'WELLBEING', 'INNER_LIFE', 'EARTH_ENERGY', 'JOURNAL', 'ABOUT'];
const VALID_POST_TYPE_LIST = ['ARTICLE', 'TOPS_NOTES', 'JOURNEY', 'EXPLORING'];
const VALID_PILLARS = new Set(VALID_PILLAR_LIST);
const VALID_POST_TYPES = new Set(VALID_POST_TYPE_LIST);

const rawPostFields = {
  title: z.string().trim().min(2, 'กรุณาระบุหัวข้อบทความอย่างน้อย 2 ตัวอักษร').max(255),
  slug: z.string().trim().max(300),
  content: z.string().trim(),
  excerpt: z.string().trim().max(1000).nullable(),
  imageUrl: z.string().trim().max(2048).refine(isValidMediaUrl, 'URL รูปภาพต้องขึ้นต้นด้วย http://, https:// หรือ /').nullable(),
  pdfUrl: z.string().trim().max(2048).refine(isValidMediaUrl, 'URL ไฟล์ PDF ต้องขึ้นต้นด้วย http://, https:// หรือ /').nullable(),
  category: z.string().trim().max(100),
  pillar: z.enum(VALID_PILLAR_LIST, { error: 'ค่า pillar ไม่ถูกต้อง' }),
  postType: z.enum(VALID_POST_TYPE_LIST, { error: 'ค่า postType ไม่ถูกต้อง' }),
  authorName: z.string().trim().max(100),
  readTime: z.string().trim().max(50),
  tags: z.string().trim().max(300).nullable(),
  published: z.boolean(),
  seriesName: z.string().trim().max(150).nullable(),
  chapter: z.string().trim().max(200).nullable(),
  episodeCode: z.string().trim().max(30).nullable(),
  episodeOrder: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().int().min(1).max(999).nullable()
  ),
  seoTitle: z.string().trim().max(255).nullable(),
  metaDescription: z.string().trim().max(500).nullable(),
  imageAlt: z.string().trim().max(300).nullable(),
};

const createPostSchema = z
  .object({
    ...rawPostFields,
    slug: rawPostFields.slug.optional(),
    content: rawPostFields.content.optional().default(''),
    excerpt: rawPostFields.excerpt.optional(),
    imageUrl: rawPostFields.imageUrl.optional(),
    pdfUrl: rawPostFields.pdfUrl.optional(),
    category: rawPostFields.category.optional().default('การวางแผนการเงิน'),
    pillar: rawPostFields.pillar.optional().default('JOURNAL'),
    postType: rawPostFields.postType.optional().default('ARTICLE'),
    authorName: rawPostFields.authorName.optional().default('ทีมงาน Living Wealth 365'),
    readTime: rawPostFields.readTime.optional().default('5 นาที'),
    tags: rawPostFields.tags.optional(),
    published: rawPostFields.published.optional().default(true),
    seriesName: rawPostFields.seriesName.optional(),
    chapter: rawPostFields.chapter.optional(),
    episodeCode: rawPostFields.episodeCode.optional(),
    episodeOrder: rawPostFields.episodeOrder.optional(),
    seoTitle: rawPostFields.seoTitle.optional(),
    metaDescription: rawPostFields.metaDescription.optional(),
    imageAlt: rawPostFields.imageAlt.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.published && (!data.content || data.content.trim().length < 10)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['content'],
        message: 'กรุณาระบุเนื้อหาบทความอย่างน้อย 10 ตัวอักษรก่อนเผยแพร่ (หรือกด "บันทึกร่าง" แทน)',
      });
    }
  });

const updatePostSchema = z
  .object(rawPostFields)
  .partial()
  .superRefine((data, ctx) => {
    if (data.published === true && data.content !== undefined && data.content.trim().length < 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['content'],
        message: 'กรุณาระบุเนื้อหาบทความอย่างน้อย 10 ตัวอักษรก่อนเผยแพร่ (หรือกด "บันทึกร่าง" แทน)',
      });
    }
  });

/**
 * 1. GET /api/posts
 * ดึงรายการบทความ (Public เห็นเฉพาะที่ published: true, Admin เห็นทั้งหมด)
 */
postsRouter.get('/', optionalUser, async (req, res) => {
  try {
    const isAdmin = req.user?.role === 'ADMIN';
    const { pillar, postType, category, seriesName, includeContent } = req.query;

    if (pillar && !VALID_PILLARS.has(String(pillar))) {
      return res.status(400).json({ error: 'ค่า pillar ไม่ถูกต้อง' });
    }
    if (postType && !VALID_POST_TYPES.has(String(postType))) {
      return res.status(400).json({ error: 'ค่า postType ไม่ถูกต้อง' });
    }

    const where = {
      ...(isAdmin ? {} : { published: true }),
      ...(pillar ? { pillar } : {}),
      ...(postType ? { postType } : {}),
      ...(category && category !== 'ทั้งหมด' ? { category } : {}),
      ...(seriesName ? { seriesName } : {}),
    };

    const withContent = includeContent === 'true' || includeContent === '1';

    const posts = await prisma.post.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        ...(withContent ? { content: true } : {}),
        excerpt: true,
        imageUrl: true,
        pdfUrl: true,
        category: true,
        pillar: true,
        postType: true,
        authorName: true,
        readTime: true,
        tags: true,
        published: true,
        seriesName: true,
        chapter: true,
        episodeCode: true,
        episodeOrder: true,
        seoTitle: true,
        metaDescription: true,
        imageAlt: true,
        createdAt: true,
        updatedAt: true,
        author: {
          select: { name: true, username: true },
        },
      },
    });

    res.set(
      'Cache-Control',
      isAdmin ? 'private, no-store' : 'public, max-age=60, stale-while-revalidate=300'
    );
    res.json({ posts });
  } catch (error) {
    console.error('[Get Posts Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลบทความได้' });
  }
});

/**
 * 2. GET /api/posts/:slug
 * ดึงรายละเอียดบทความเดี่ยวตาม Slug
 */
postsRouter.get('/:slug', optionalUser, async (req, res) => {
  try {
    const { slug } = req.params;
    const post = await prisma.post.findUnique({
      where: { slug },
      include: {
        author: { select: { name: true, username: true } },
      },
    });

    if (!post) {
      return res.status(404).json({ error: 'ไม่พบบทความที่ต้องการ' });
    }

    if (!post.published && req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'บทความนี้ยังไม่เปิดเผยต่อสาธารณะ' });
    }

    if (req.user?.role === 'ADMIN' || !post.published) {
      res.setHeader('Cache-Control', 'private, no-store');
    }

    res.json({ post });
  } catch (error) {
    console.error('[Get Post Slug Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลบทความได้' });
  }
});

/**
 * 3. POST /api/posts
 * สร้างบทความใหม่ (สำหรับ Admin - ป้องกัน Slug ชน)
 */
postsRouter.post('/', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const parsed = createPostSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลบทความไม่ถูกต้อง' });
    }

    const data = parsed.data;
    let postSlug = data.slug || data.title.toLowerCase().replace(/[^a-z0-9ก-๙]+/g, '-').replace(/^-|-$/g, '');
    if (!postSlug) postSlug = `post-${Date.now()}`;

    // เช็กความซ้ำของ Slug เพื่อป้องกัน DB Unique Constraint Error (500)
    const existing = await prisma.post.findUnique({ where: { slug: postSlug } });
    if (existing) {
      postSlug = `${postSlug}-${Date.now().toString().slice(-4)}`;
    }

    const newPost = await prisma.post.create({
      data: {
        title: data.title,
        slug: postSlug,
        content: data.content,
        excerpt: data.excerpt || null,
        imageUrl: data.imageUrl || null,
        pdfUrl: data.pdfUrl || null,
        category: data.category,
        pillar: data.pillar,
        postType: data.postType,
        authorName: data.authorName,
        readTime: data.readTime,
        tags: data.tags ?? null,
        published: data.published,
        seriesName: data.seriesName || null,
        chapter: data.chapter || null,
        episodeCode: data.episodeCode || null,
        episodeOrder: data.episodeOrder ?? null,
        seoTitle: data.seoTitle || null,
        metaDescription: data.metaDescription || null,
        imageAlt: data.imageAlt || null,
        authorId: req.user.id,
      },
    });

    res.status(201).json({ message: 'สร้างบทความสำเร็จ', post: newPost });
  } catch (error) {
    console.error('[Create Post Error]:', error);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการสร้างบทความ' });
  }
});

/**
 * 4. PATCH /api/posts/:id
 * อัปเดตบทความ (สำหรับ Admin)
 */
postsRouter.patch('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const parsed = updatePostSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'ข้อมูลบทความไม่ถูกต้อง' });
    }

    const data = parsed.data;
    let postSlug;
    if (typeof data.slug === 'string' && data.slug.trim().length > 0) {
      postSlug = data.slug.trim().toLowerCase().replace(/[^a-z0-9ก-๙]+/g, '-').replace(/^-|-$/g, '');
      if (postSlug) {
        const existing = await prisma.post.findUnique({ where: { slug: postSlug } });
        if (existing && existing.id !== id) {
          postSlug = `${postSlug}-${Date.now().toString().slice(-4)}`;
        }
      } else {
        postSlug = undefined;
      }
    }

    const existingMedia = await prisma.post.findUnique({
      where: { id },
      select: { imageUrl: true, pdfUrl: true, content: true, published: true },
    });
    if (!existingMedia) {
      return res.status(404).json({ error: 'ไม่พบบทความที่ต้องการแก้ไข' });
    }
    const nextPublished = data.published ?? existingMedia.published;
    const nextContent = data.content !== undefined ? data.content : existingMedia.content;
    if (nextPublished && (!nextContent || nextContent.trim().length < 10)) {
      return res.status(400).json({ error: 'กรุณาระบุเนื้อหาบทความอย่างน้อย 10 ตัวอักษรก่อนเผยแพร่ (หรือกด "บันทึกร่าง" แทน)' });
    }

    const updatedPost = await prisma.post.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(postSlug !== undefined ? { slug: postSlug } : {}),
        ...(data.content !== undefined ? { content: data.content } : {}),
        ...(data.excerpt !== undefined ? { excerpt: data.excerpt || null } : {}),
        ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl || null } : {}),
        ...(data.pdfUrl !== undefined ? { pdfUrl: data.pdfUrl || null } : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.pillar !== undefined ? { pillar: data.pillar } : {}),
        ...(data.postType !== undefined ? { postType: data.postType } : {}),
        ...(data.authorName !== undefined ? { authorName: data.authorName } : {}),
        ...(data.readTime !== undefined ? { readTime: data.readTime } : {}),
        ...(data.tags !== undefined ? { tags: data.tags } : {}),
        ...(data.published !== undefined ? { published: data.published } : {}),
        ...(data.seriesName !== undefined ? { seriesName: data.seriesName || null } : {}),
        ...(data.chapter !== undefined ? { chapter: data.chapter || null } : {}),
        ...(data.episodeCode !== undefined ? { episodeCode: data.episodeCode || null } : {}),
        ...(data.episodeOrder !== undefined ? { episodeOrder: data.episodeOrder ?? null } : {}),
        ...(data.seoTitle !== undefined ? { seoTitle: data.seoTitle || null } : {}),
        ...(data.metaDescription !== undefined ? { metaDescription: data.metaDescription || null } : {}),
        ...(data.imageAlt !== undefined ? { imageAlt: data.imageAlt || null } : {}),
      },
    });

    // Clean up replaced/cleared R2 objects (compare keys so #lwframe-only edits never delete)
    const staleUrls = [];
    if (
      data.imageUrl !== undefined &&
      existingMedia.imageUrl &&
      extractR2Key(existingMedia.imageUrl) !== extractR2Key(updatedPost.imageUrl)
    ) {
      staleUrls.push(existingMedia.imageUrl);
    }
    if (
      data.pdfUrl !== undefined &&
      existingMedia.pdfUrl &&
      extractR2Key(existingMedia.pdfUrl) !== extractR2Key(updatedPost.pdfUrl)
    ) {
      staleUrls.push(existingMedia.pdfUrl);
    }
    if (staleUrls.length > 0) {
      await deleteR2Urls(staleUrls);
    }

    res.json({ message: 'อัปเดตบทความสำเร็จ', post: updatedPost });
  } catch (error) {
    if (error?.code === 'P2025') {
      return res.status(404).json({ error: 'ไม่พบบทความที่ต้องการแก้ไข' });
    }
    console.error('[Update Post Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถอัปเดตบทความได้' });
  }
});

/**
 * 5. DELETE /api/posts/:id
 * ลบบทความ (สำหรับ Admin)
 */
postsRouter.delete('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await prisma.post.delete({ where: { id } });
    await deleteR2Urls([deleted.imageUrl, deleted.pdfUrl]);
    res.json({ message: 'ลบบทความเรียบร้อยแล้ว' });
  } catch (error) {
    if (error?.code === 'P2025') {
      return res.status(404).json({ error: 'ไม่พบบทความที่ต้องการลบ' });
    }
    console.error('[Delete Post Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถลบบทความได้' });
  }
});
