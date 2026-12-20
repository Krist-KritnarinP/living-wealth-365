import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import path from 'path';
import fs from 'fs';

// Routes
import { healthRouter } from './routes/health.js';
import { authRouter } from './routes/auth.js';
import { leadsRouter } from './routes/leads.js';
import { postsRouter } from './routes/posts.js';
import { productsRouter } from './routes/products.js';
import { wishlistRouter } from './routes/wishlist.js';
import { insurancePlansRouter } from './routes/insurancePlans.js';
import { workshopsRouter } from './routes/workshops.js';
import { retirementPlansRouter } from './routes/retirementPlans.js';
import { uploadRouter } from './routes/upload.js';
import { siteConfigRouter } from './routes/siteConfig.js';
import { cartRouter } from './routes/cart.js';
import { ordersRouter } from './routes/orders.js';
import { activityLogsRouter } from './routes/activityLogs.js';
import { analyticsRouter } from './routes/analytics.js';
import { adminInsightsRouter } from './routes/adminInsights.js';
import { personalityRouter } from './routes/personality.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Trust reverse proxy (Render, Cloudflare, Fly.io) for accurate IP rate-limiting
app.set('trust proxy', 1);

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
const isProd = process.env.NODE_ENV === 'production';
const allowedOrigins = new Set([
  'https://livingwealth365.com',
  'https://www.livingwealth365.com',
  'https://livingwealth365.vercel.app',
  ...(!isProd ? ['http://localhost:5173'] : []),
  ...(process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
    : []),
]);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      const corsErr = new Error(`Origin ${origin} not allowed by CORS`);
      corsErr.status = 403;
      return callback(corsErr);
    },
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// 🛡️ CSRF Defense-in-Depth for SameSite=None Cookie-Authenticated Mutations
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
app.use('/api', (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) return next();
  const hasAuthCookie = Boolean(req.cookies?.lw365_access || req.cookies?.lw365_refresh);
  if (!hasAuthCookie) return next();

  const origin = req.headers.origin;
  const secFetchSite = req.headers['sec-fetch-site'];
  if (origin && !allowedOrigins.has(origin)) {
    return res.status(403).json({ error: 'Cross-site request blocked by CSRF policy' });
  }
  if (!origin && secFetchSite === 'cross-site') {
    return res.status(403).json({ error: 'Cross-site request blocked by CSRF policy' });
  }
  return next();
});

// 🛡️ Baseline Global API Rate Limiter (250 req / 15 min per IP)
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 250,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'มีการร้องขอมากเกินไป กรุณารอสักครู่แล้วลองใหม่' },
  })
);

// 📂 Static File Serving (Uploads fallback — force attachment on PDF/non-images to prevent Stored XSS)
app.use(
  '/uploads',
  express.static(uploadsDir, {
    setHeaders: (res, filePath) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (!/\.(jpe?g|png|webp|gif)$/i.test(filePath)) {
        res.setHeader('Content-Disposition', 'attachment');
      }
    },
  })
);

// 🚀 API Routes
app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/leads', leadsRouter);
app.use('/api/posts', postsRouter);
app.use('/api/products', productsRouter);
app.use('/api/wishlist', wishlistRouter);
app.use('/api/insurance-plans', insurancePlansRouter);
app.use('/api/workshops', workshopsRouter);
app.use('/api/retirement-plans', retirementPlansRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/site-config', siteConfigRouter);
app.use('/api/cart', cartRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/activity-logs', activityLogsRouter);
app.use('/api/analytics', express.text({ type: 'text/plain', limit: '64kb' }), analyticsRouter);
app.use('/api/admin/insights', adminInsightsRouter);
app.use('/api/personality', personalityRouter);

// Global Error Handler
app.use(errorHandler);

// Start server
const server = app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`✨ [Living Wealth 365 Backend API] Online`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log(`🛡️ Health: http://localhost:${PORT}/api/health`);
  console.log(`🔐 Auth: http://localhost:${PORT}/api/auth`);
  console.log(`📋 Leads: http://localhost:${PORT}/api/leads`);
  console.log(`📰 Posts: http://localhost:${PORT}/api/posts`);
  console.log(`💎 Products: http://localhost:${PORT}/api/products`);
  console.log(`📑 Plans: http://localhost:${PORT}/api/insurance-plans`);
  console.log(`💖 Wishlist: http://localhost:${PORT}/api/wishlist`);
  console.log(`===================================================`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ [PORT IN USE] Port ${PORT} กำลังถูกใช้งานโดย Process อื่นอยู่`);
    console.error(`👉 วิธีแก้: ปิด process ที่ค้างอยู่ หรือรัน 'npx kill-port ${PORT}'\n`);
  } else {
    console.error('❌ Server startup error:', err);
  }
  process.exit(1);
});

export default app;
