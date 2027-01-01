import { Router } from 'express';
import { prisma } from '../lib/prisma.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.json({
    status: 'ok',
    service: 'Living Wealth 365 Backend API',
    timestamp: new Date().toISOString(),
    ...(!isProd ? { environment: process.env.NODE_ENV || 'development', uptime: process.uptime() } : {}),
  });
});

// Readiness probe for UptimeRobot / load balancers (checks PostgreSQL liveness with 3s timeout)
healthRouter.get('/ready', async (_req, res) => {
  let timer;
  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('DB health probe timeout')), 3000);
      }),
    ]);
    return res.json({ status: 'ok', db: 'up', timestamp: new Date().toISOString() });
  } catch (err) {
    console.error('[Health Ready Error]:', err?.message || err);
    return res.status(503).json({ status: 'error', db: 'down', timestamp: new Date().toISOString() });
  } finally {
    clearTimeout(timer);
  }
});
