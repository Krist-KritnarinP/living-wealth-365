import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticateUser, requireAdmin, optionalUser } from '../middleware/auth.js';
import { deleteR2Urls } from '../lib/r2.js';
import { isValidMediaUrl, toSlug, sanitizeMediaUrlList } from '../lib/validators.js';
import { workshopFeedbackRouter } from './workshops/feedbackRoutes.js';

export const workshopsRouter = Router();

const TRACK_LABELS = {
  AROMA_WELLNESS: 'ปรุงน้ำหอม Essential Oil & พลังงาน',
  CORPORATE_SQ: 'Corporate Wellbeing & ภาวะผู้นำ (SQ)',
  CRYSTAL: 'ทำหินมงคล & แร่ธาตุ',
  LIFE_WEALTH: 'ศาสตร์ชีวิต & การเงิน',
  WELLBEING_THERAPY: 'บำบัด สมาธิ & คำปรึกษา',
};

const ensureArray = (val) => (Array.isArray(val) ? val : []);

/**
 * 1. GET /api/workshops
 */
workshopsRouter.get('/', optionalUser, async (req, res) => {
  try {
    const { track, audience } = req.query;
    const isAdmin = req.user?.role === 'ADMIN';

    const workshops = await prisma.workshop.findMany({
      where: {
        ...(isAdmin ? {} : { isActive: true }),
        ...(track && track !== 'ALL' ? { track: String(track).toUpperCase() } : {}),
      },
      include: {
        feedbacks: {
          where: isAdmin ? {} : { isApproved: true },
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });

    const filtered =
      audience && audience !== 'ALL'
        ? workshops.filter((w) => ensureArray(w.audiences).includes(String(audience).toUpperCase()))
        : workshops;

    if (!req.user) {
      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    } else {
      res.setHeader('Cache-Control', 'private, no-store');
    }
    res.json({ workshops: filtered });
  } catch (error) {
    console.error('[Get Workshops Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลเวิร์กชอปได้' });
  }
});

/**
 * 2–5. /api/workshops/feedbacks (must mount before /:slug)
 */
workshopsRouter.use('/feedbacks', workshopFeedbackRouter);

/**
 * 6. GET /api/workshops/:slug
 */
workshopsRouter.get('/:slug', optionalUser, async (req, res) => {
  try {
    const { slug } = req.params;
    const isAdmin = req.user?.role === 'ADMIN';

    const workshop = await prisma.workshop.findFirst({
      where: { OR: [{ slug }, { id: slug }] },
      include: {
        feedbacks: {
          where: isAdmin ? {} : { isApproved: true },
          orderBy: { createdAt: 'desc' },
          take: 100,
        },
      },
    });

    if (!workshop) {
      return res.status(404).json({ error: 'ไม่พบหลักสูตรเวิร์กชอปที่ต้องการ' });
    }

    if (!workshop.isActive && !isAdmin) {
      return res.status(403).json({ error: 'หลักสูตรนี้ยังไม่เปิดเผยแพร่' });
    }

    if (!req.user) {
      res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    } else {
      res.setHeader('Cache-Control', 'private, no-store');
    }
    res.json({ workshop });
  } catch (error) {
    console.error('[Get Workshop Detail Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถดึงรายละเอียดเวิร์กชอปได้' });
  }
});

/**
 * 7. POST /api/workshops
 */
workshopsRouter.post('/', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const {
      slug,
      track = 'CRYSTAL',
      trackLabel,
      audiences = ['CORPORATE', 'SMALL_GROUP'],
      title,
      subtitle = '',
      duration = '2.5 – 3 ชั่วโมง',
      groupSize = '6–12 คน (กลุ่มเล็ก) / 20–60 คน (องค์กร)',
      format = 'On-site / Studio / ออฟฟิศองค์กร',
      facilitator = 'ทีมงาน Living Wealth 365',
      imageUrl = null,
      painPoints = [],
      whatAndHow = [],
      outcomes = [],
      highlights = [],
      agenda = [],
      takeaways = '',
      credits = [],
      slides = [],
      isActive = true,
      sortOrder = 0,
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'กรุณาระบุชื่อหลักสูตรเวิร์กชอป' });
    }
    if (imageUrl && !isValidMediaUrl(String(imageUrl))) {
      return res.status(400).json({ error: 'URL รูปภาพไม่ถูกต้อง (ต้องขึ้นต้นด้วย http://, https:// หรือ /)' });
    }

    const normalizedTrack = String(track).toUpperCase();
    const workshop = await prisma.workshop.create({
      data: {
        slug: slug ? toSlug(slug, 'workshop') : toSlug(title, 'workshop'),
        track: normalizedTrack,
        trackLabel: trackLabel || TRACK_LABELS[normalizedTrack] || 'เวิร์กชอปพิเศษ',
        audiences: ensureArray(audiences),
        title: String(title).trim(),
        subtitle: String(subtitle).trim(),
        duration: String(duration).trim(),
        groupSize: String(groupSize).trim(),
        format: String(format).trim(),
        facilitator: String(facilitator).trim() || 'ทีมงาน Living Wealth 365',
        imageUrl: imageUrl ? String(imageUrl).trim() : null,
        painPoints: ensureArray(painPoints),
        whatAndHow: ensureArray(whatAndHow),
        outcomes: ensureArray(outcomes),
        highlights: ensureArray(highlights),
        agenda: ensureArray(agenda),
        takeaways: takeaways ? String(takeaways).trim() : null,
        credits: ensureArray(credits),
        slides: sanitizeMediaUrlList(slides),
        isActive: Boolean(isActive),
        sortOrder: Number.isFinite(Number(sortOrder)) ? parseInt(sortOrder, 10) : 0,
      },
      include: { feedbacks: true },
    });

    res.status(201).json({ message: 'สร้างหลักสูตรเวิร์กชอปสำเร็จ', workshop });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'URL Slug นี้ถูกใช้งานแล้ว กรุณาเปลี่ยน Slug ใหม่' });
    }
    console.error('[Create Workshop Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถสร้างหลักสูตรเวิร์กชอปได้' });
  }
});

/**
 * 8. PATCH /api/workshops/:id
 */
workshopsRouter.patch('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;

    const data = {};
    if (body.slug !== undefined && String(body.slug).trim()) {
      data.slug = toSlug(body.slug, 'workshop');
    }
    if (body.track !== undefined) {
      data.track = String(body.track).toUpperCase();
      if (body.trackLabel === undefined) {
        data.trackLabel = TRACK_LABELS[data.track] || 'เวิร์กชอปพิเศษ';
      }
    }
    if (body.trackLabel !== undefined) data.trackLabel = String(body.trackLabel).trim();
    if (body.audiences !== undefined) data.audiences = ensureArray(body.audiences);
    if (body.title !== undefined) data.title = String(body.title).trim();
    if (body.subtitle !== undefined) data.subtitle = String(body.subtitle).trim();
    if (body.duration !== undefined) data.duration = String(body.duration).trim();
    if (body.groupSize !== undefined) data.groupSize = String(body.groupSize).trim();
    if (body.format !== undefined) data.format = String(body.format).trim();
    if (body.facilitator !== undefined) data.facilitator = String(body.facilitator).trim();
    if (body.imageUrl !== undefined) {
      const nextImg = body.imageUrl ? String(body.imageUrl).trim() : null;
      if (nextImg && !isValidMediaUrl(nextImg)) {
        return res.status(400).json({ error: 'URL รูปภาพไม่ถูกต้อง (ต้องขึ้นต้นด้วย http://, https:// หรือ /)' });
      }
      data.imageUrl = nextImg;
    }
    if (body.painPoints !== undefined) data.painPoints = ensureArray(body.painPoints);
    if (body.whatAndHow !== undefined) data.whatAndHow = ensureArray(body.whatAndHow);
    if (body.outcomes !== undefined) data.outcomes = ensureArray(body.outcomes);
    if (body.highlights !== undefined) data.highlights = ensureArray(body.highlights);
    if (body.agenda !== undefined) data.agenda = ensureArray(body.agenda);
    if (body.takeaways !== undefined) data.takeaways = body.takeaways ? String(body.takeaways).trim() : null;
    if (body.credits !== undefined) data.credits = ensureArray(body.credits);
    if (body.slides !== undefined) data.slides = sanitizeMediaUrlList(body.slides);
    if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);
    if (body.sortOrder !== undefined) data.sortOrder = parseInt(body.sortOrder, 10) || 0;

    const workshop = await prisma.workshop.update({
      where: { id },
      data,
      include: { feedbacks: { orderBy: { createdAt: 'desc' } } },
    });

    res.json({ message: 'อัปเดตหลักสูตรเวิร์กชอปเรียบร้อยแล้ว', workshop });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'URL Slug นี้ถูกใช้งานแล้ว กรุณาเปลี่ยน Slug ใหม่' });
    }
    console.error('[Update Workshop Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถอัปเดตหลักสูตรเวิร์กชอปได้' });
  }
});

/**
 * 9. DELETE /api/workshops/:id
 */
workshopsRouter.delete('/:id', authenticateUser, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await prisma.workshop.delete({ where: { id } });
    const slides = Array.isArray(deleted.slides) ? deleted.slides : [];
    await deleteR2Urls([deleted.imageUrl, ...slides]);
    res.json({ message: 'ลบหลักสูตรเวิร์กชอปเรียบร้อยแล้ว' });
  } catch (error) {
    console.error('[Delete Workshop Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถลบหลักสูตรเวิร์กชอปได้' });
  }
});
