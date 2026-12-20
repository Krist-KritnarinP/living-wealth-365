import { Router } from 'express';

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
