import { Router } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { z } from 'zod';
import {
  ReleaseChannelSchema,
  ReleaseManifestSchema,
  ReleasePlatformSchema,
  getLatestApprovedRelease,
  type ReleaseRecord,
} from '@geosnap/shared';
import { ReleaseModel } from '../models/Release';

const QuerySchema = z.object({
  platform: ReleasePlatformSchema.default('android'),
  channel: ReleaseChannelSchema.default('stable'),
});

async function loadLocalManifest(platform: 'android' | 'ios'): Promise<ReleaseRecord[]> {
  const manifestPath = path.resolve(process.cwd(), '../../releases', `${platform}.json`);
  try {
    const raw = await fs.readFile(manifestPath, 'utf8');
    const parsed = ReleaseManifestSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data.releases : [];
  } catch {
    return [];
  }
}

export function createReleasesRouter(): Router {
  const router = Router();

  router.get('/latest', async (req, res) => {
    const parsed = QuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid platform or channel query parameter.' },
      });
      return;
    }

    const { platform, channel } = parsed.data;

    if (mongoose.connection.readyState === 1) {
      const doc = await ReleaseModel.findOne({ platform, channel, isApproved: true })
        .sort({ versionCode: -1 })
        .lean();
      if (doc) {
        res.json({ release: doc });
        return;
      }
    }

    const localReleases = await loadLocalManifest(platform);
    const latest = getLatestApprovedRelease(
      { product: 'GeoSnap', platform, releases: localReleases },
      channel,
    );

    if (!latest) {
      res.status(404).json({
        error: {
          code: 'NO_RELEASE_AVAILABLE',
          message: `No approved ${channel} release is currently published for ${platform}.`,
        },
      });
      return;
    }

    res.json({ release: latest });
  });

  router.get('/', async (req, res) => {
    const platformParsed = ReleasePlatformSchema.safeParse(req.query.platform ?? 'android');
    if (!platformParsed.success) {
      res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid platform parameter.' },
      });
      return;
    }
    const platform = platformParsed.data;

    if (mongoose.connection.readyState === 1) {
      const docs = await ReleaseModel.find({ platform, isApproved: true })
        .sort({ versionCode: -1 })
        .limit(20)
        .lean();
      if (docs.length > 0) {
        res.json({ platform, releases: docs });
        return;
      }
    }

    const localReleases = await loadLocalManifest(platform);
    res.json({ platform, releases: localReleases });
  });

  return router;
}
