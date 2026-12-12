import mongoose from 'mongoose';
import { createApp } from './app';
import { loadEnv } from './config/env';
import { logger } from './utils/logger';

async function main() {
  const env = loadEnv();

  if (env.MONGODB_URI) {
    try {
      await mongoose.connect(env.MONGODB_URI);
      logger.info('Connected to MongoDB');
    } catch (err) {
      logger.warn('MongoDB connection unavailable; falling back to local release manifests', {
        reason: err instanceof Error ? err.message : 'unknown',
      });
    }
  }

  const app = createApp({ corsOrigin: env.CORS_ORIGIN });
  app.listen(env.PORT, () => {
    logger.info(`GeoSnap API listening on port ${env.PORT}`, { env: env.NODE_ENV });
  });
}

main().catch((err) => {
  logger.error('Fatal startup error', { message: err instanceof Error ? err.message : 'unknown' });
  process.exit(1);
});
