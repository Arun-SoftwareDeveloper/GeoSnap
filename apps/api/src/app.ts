import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createReleasesRouter } from './routes/releases';
import { createContactRouter } from './routes/contact';
import { createLocationSharesRouter } from './routes/locationShares';
import { logger } from './utils/logger';

export interface CreateAppOptions {
  corsOrigin: string;
}

export function createApp(options: CreateAppOptions): Express {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: options.corsOrigin.split(',').map((o) => o.trim()),
      methods: ['GET', 'POST'],
    }),
  );
  app.use(express.json({ limit: '100kb' }));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
  });

  const contactLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use('/api/v1', apiLimiter);

  app.get('/api/v1/health', (_req, res) => {
    res.json({ status: 'ok', service: 'geosnap-api' });
  });

  app.use('/api/v1/releases', createReleasesRouter());
  app.use('/api/v1/contact', contactLimiter, createContactRouter());
  app.use('/api/v1/location-shares', createLocationSharesRouter());

  app.use((_req, res) => {
    res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'Endpoint not found.' },
    });
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    logger.error('Unhandled API error', { message: err.message });
    res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' },
    });
  });

  return app;
}
