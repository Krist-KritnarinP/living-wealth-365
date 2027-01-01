import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticateUser, requireAdmin } from '../middleware/auth.js';
import {
  uploadToR2,
  deleteFromR2,
  extractR2Key,
  getR2StorageUsage,
  isR2Configured,
  R2_BUCKET_NAME,
  R2_PUBLIC_DOMAIN,
} from '../lib/r2.js';
import { optimizePdfBuffer } from '../lib/pdfOptimizer.js';

const uploadRouter = express.Router();

const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// ตรวจสอบประเภทไฟล์ที่รองรับ (รูปภาพและ PDF - ไม่อนุญาต SVG เพื่อป้องกัน Stored XSS)
const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'application/pdf': '.pdf',
};

export function detectMagicMime(buffer) {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (buffer.slice(0, 4).toString('ascii') === 'RIFF' && buffer.slice(8, 12).toString('ascii') === 'WEBP') {
    return 'image/webp';
  }
  const head6 = buffer.slice(0, 6).toString('ascii');
  if (head6 === 'GIF87a' || head6 === 'GIF89a') return 'image/gif';
  if (buffer.slice(0, 5).toString('ascii') === '%PDF-') return 'application/pdf';
  return null;
}

const fileFilter = (req, file, cb) => {
  if (MIME_TO_EXT[String(file.mimetype || '').toLowerCase()]) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'ประเภทไฟล์ไม่ถูกต้อง! รองรับเฉพาะไฟล์รูปภาพ (JPG, PNG, WebP, GIF) หรือไฟล์เอกสาร PDF เท่านั้น'
      ),
      false
    );
  }
};

// ใช้ Memory Storage หากเปิดใช้ Cloudflare R2 เพื่อส่ง Buffer ตรงไป Cloudflare ทันที
// ใช้ Disk Storage หากยังไม่ได้ตั้งค่า R2 เพื่อเป็นตัวสำรองสำหรับ Local Development
const storage = isR2Configured
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, uploadsDir);
      },
      filename: (req, file, cb) => {
        const safeExt = MIME_TO_EXT[String(file.mimetype || '').toLowerCase()] || '.bin';
        const rawExt = path.extname(file.originalname);
        const baseName = path
          .basename(file.originalname, rawExt)
          .replace(/[^a-zA-Z0-9_\u0E00-\u0E7F-]/g, '_')
          .slice(0, 40);
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
        cb(null, `${baseName}-${uniqueSuffix}${safeExt}`);
      },
    });

const MAX_UPLOAD_SIZE_MB = 15;

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_UPLOAD_SIZE_MB * 1024 * 1024, // จำกัดขนาดสูงสุด 15MB (ปลอดภัยกับ Render 512MB RAM)
  },
});

/**
 * GET /api/upload/status
 * ตรวจสอบสถานะการเชื่อมต่อ Cloudflare R2 (เฉพาะ Admin)
 */
uploadRouter.get('/status', authenticateUser, requireAdmin, (req, res) => {
  res.json({
    storage: isR2Configured ? 'CLOUDFLARE_R2' : 'LOCAL',
    isR2: isR2Configured,
    bucket: R2_BUCKET_NAME || null,
    publicDomain: R2_PUBLIC_DOMAIN,
    maxFileSizeMB: MAX_UPLOAD_SIZE_MB,
  });
});

/**
 * GET /api/upload/storage
 * ดึงสถิติพื้นที่จัดเก็บจริงแบบเรียลไทม์ 100% ตรงจาก Cloudflare R2 Bucket (เฉพาะ Admin)
 */
uploadRouter.get('/storage', authenticateUser, requireAdmin, async (req, res) => {
  try {
    if (isR2Configured) {
      const stats = await getR2StorageUsage();
      const maxBytes = 5 * 1024 * 1024 * 1024; // 5 GB
      return res.json({
        success: true,
        ...stats,
        maxBytes,
        maxMB: 5000,
        usagePercent: Number(((stats.totalBytes / maxBytes) * 100).toFixed(4)),
      });
    }

    return res.json({
      success: true,
      storage: 'LOCAL',
      totalBytes: 0,
      totalMB: 0,
      totalCount: 0,
      objects: [],
      maxBytes: 5 * 1024 * 1024 * 1024,
      maxMB: 5000,
      usagePercent: 0,
    });
  } catch (error) {
    console.error('[Get Storage Error]:', error);
    res.status(500).json({ error: 'ไม่สามารถดึงข้อมูล Storage จาก Cloudflare R2 ได้' });
  }
});

/**
 * POST /api/upload
 * อัปโหลดรูปภาพ หรือไฟล์ PDF เข้าสู่ Cloudflare R2 หรือ Local Storage
 */
uploadRouter.post(
  '/',
  authenticateUser,
  requireAdmin,
  (req, res, next) => {
    upload.single('file')(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ error: `ขนาดไฟล์เกินกำหนด (สูงสุดไม่เกิน ${MAX_UPLOAD_SIZE_MB}MB)` });
        }
        return res.status(400).json({ error: `Multer error: ${err.message}` });
      } else if (err) {
        return res.status(400).json({ error: err.message });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'ไม่พบไฟล์ที่ต้องการอัปโหลด' });
      }

      // Verify actual magic bytes to block spoofed MIME / disguised HTML or SVG uploads
      const headerBuf = req.file.buffer
        ? req.file.buffer.subarray(0, 16)
        : (() => {
            const fd = fs.openSync(req.file.path, 'r');
            const buf = Buffer.alloc(16);
            try {
              fs.readSync(fd, buf, 0, 16, 0);
            } finally {
              fs.closeSync(fd);
            }
            return buf;
          })();
      const detectedMime = detectMagicMime(headerBuf);
      if (!detectedMime) {
        if (req.file.path && fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
        return res.status(400).json({ error: 'เนื้อหาไฟล์ไม่ตรงกับประเภทรูปภาพหรือ PDF ที่อนุญาต' });
      }

      const safeExt = MIME_TO_EXT[detectedMime];
      const rawExt = path.extname(req.file.originalname);
      const baseName = path
        .basename(req.file.originalname, rawExt)
        .replace(/[^a-zA-Z0-9_\u0E00-\u0E7F-]/g, '_')
        .slice(0, 40);
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
      const filename = `${baseName}-${uniqueSuffix}${safeExt}`;

      // ☁️ หากเปิดใช้ Cloudflare R2 ให้ส่ง Buffer ขึ้น R2 โดยตรง
      if (isR2Configured) {
        let uploadBuffer = req.file.buffer;
        let pdfOpt = null;
        if (detectedMime === 'application/pdf') {
          pdfOpt = await optimizePdfBuffer(req.file.buffer);
          uploadBuffer = pdfOpt.buffer;
        }

        const r2Result = await uploadToR2({
          buffer: uploadBuffer,
          filename,
          mimetype: detectedMime,
        });
        const uploadedSize = uploadBuffer.length;
        // Release raw buffer references immediately so GC can reclaim heap on 512MB Render container
        uploadBuffer = null;
        req.file.buffer = null;

        return res.status(201).json({
          message: 'อัปโหลดไฟล์ขึ้น Cloudflare R2 สำเร็จเรียบร้อย',
          url: r2Result.url,
          relativeUrl: r2Result.url,
          filename,
          originalname: req.file.originalname,
          mimetype: detectedMime,
          size: uploadedSize,
          ...(pdfOpt?.optimized
            ? { originalSize: pdfOpt.originalSize, savedBytes: pdfOpt.savedBytes }
            : {}),
          storage: 'CLOUDFLARE_R2',
          isR2: true,
        });
      }

      // ป้องกันการเขียนไฟล์ลง Ephemeral Disk บน Production หากตั้งค่า R2 ขาดหาย
      if (process.env.NODE_ENV === 'production') {
        if (req.file.path && fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
        return res.status(503).json({
          error: 'ระบบจัดเก็บไฟล์ Cloudflare R2 ยังไม่พร้อมใช้งาน กรุณาตรวจสอบการตั้งค่าเซิร์ฟเวอร์',
        });
      }

      // 💻 หากยังไม่ได้ต่อ R2 ให้บันทึกลง Local Disk ชั่วคราว (Fallback)
      if (detectedMime === 'application/pdf' && req.file.path && fs.existsSync(req.file.path)) {
        const diskBuf = fs.readFileSync(req.file.path);
        const pdfOpt = await optimizePdfBuffer(diskBuf);
        if (pdfOpt.optimized) {
          fs.writeFileSync(req.file.path, pdfOpt.buffer);
          req.file.size = pdfOpt.optimizedSize;
        }
      }
      const protocol = req.protocol;
      const host = req.get('host');
      const fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;
      const relativeUrl = `/uploads/${req.file.filename}`;

      return res.status(201).json({
        message: 'อัปโหลดไฟล์สำเร็จเรียบร้อย (Local Storage)',
        url: fileUrl,
        relativeUrl,
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        storage: 'LOCAL',
        isR2: false,
      });
    } catch (error) {
      console.error('[Upload File Error]:', error);
      res.status(500).json({ error: 'เกิดข้อผิดพลาดในการบันทึกไฟล์ขึ้น Cloudflare R2' });
    }
  }
);

async function handleDeleteUpload(req, res) {
  try {
    const rawKey = req.query.key || req.params.filename || '';
    const r2Key = extractR2Key(String(rawKey));
    const localBasename = path.basename(r2Key || String(rawKey));

    if (!r2Key) {
      return res.status(400).json({ error: 'ชื่อไฟล์ไม่ถูกต้อง' });
    }

    if (isR2Configured) {
      await deleteFromR2(r2Key);
    }

    // ตรวจสอบและลบจาก local disk ด้วยหากมี (จำกัดเฉพาะไฟล์ระดับบนใน uploadsDir)
    const localFilePath = path.join(uploadsDir, localBasename);
    if (fs.existsSync(localFilePath)) {
      try {
        fs.unlinkSync(localFilePath);
      } catch (unlinkErr) {
        console.warn('[Local File Delete Warning]:', unlinkErr.message);
      }
    }

    return res.json({
      message: 'ลบไฟล์ออกจากระบบสำเร็จเรียบร้อย',
      filename: r2Key,
    });
  } catch (error) {
    console.error('[Delete File Error]:', error);
    return res.status(500).json({ error: 'เกิดข้อผิดพลาดในการลบไฟล์' });
  }
}

/**
 * DELETE /api/upload?key=retirement-series/foo.webp (Proxy-safe for subfolder keys)
 * DELETE /api/upload/:filename
 */
uploadRouter.delete('/', authenticateUser, requireAdmin, handleDeleteUpload);
uploadRouter.delete('/:filename', authenticateUser, requireAdmin, handleDeleteUpload);

export { uploadRouter };
