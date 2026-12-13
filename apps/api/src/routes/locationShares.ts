import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';

const CreateShareSchema = z.object({
  consentGranted: z.literal(true),
  durationMinutes: z.union([z.literal(15), z.literal(60), z.literal(480)]),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracyMeters: z.number().nonnegative().nullable().optional(),
});

const UpdateShareSchema = z.object({
  revokeToken: z.string().min(16),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracyMeters: z.number().nonnegative().nullable().optional(),
});

const RevokeShareSchema = z.object({
  revokeToken: z.string().min(16),
});

interface LiveShareSession {
  shareId: string;
  revokeTokenHash: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number | null;
  expiresAtMs: number;
  updatedAtMs: number;
  revoked: boolean;
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function createLocationSharesRouter(): Router {
  const router = Router();
  const sessions = new Map<string, LiveShareSession>();

  router.post('/', (req, res) => {
    const parsed = CreateShareSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Explicit consent, valid duration (15/60/480 min), and WGS84 coordinates are required.',
        },
      });
      return;
    }

    const shareId = crypto.randomBytes(12).toString('hex');
    const revokeToken = crypto.randomBytes(24).toString('hex');
    const now = Date.now();
    const expiresAtMs = now + parsed.data.durationMinutes * 60_000;

    sessions.set(shareId, {
      shareId,
      revokeTokenHash: hashToken(revokeToken),
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      accuracyMeters: parsed.data.accuracyMeters ?? null,
      expiresAtMs,
      updatedAtMs: now,
      revoked: false,
    });

    res.status(201).json({
      shareId,
      revokeToken,
      expiresAtMs,
    });
  });

  router.get('/:shareId', (req, res) => {
    const session = sessions.get(req.params.shareId);
    if (!session) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Share session not found.' } });
      return;
    }
    if (session.revoked || Date.now() >= session.expiresAtMs) {
      sessions.delete(session.shareId);
      res.status(410).json({
        error: { code: 'SESSION_ENDED', message: 'Live location session has expired or been revoked.' },
      });
      return;
    }

    res.json({
      shareId: session.shareId,
      latitude: session.latitude,
      longitude: session.longitude,
      accuracyMeters: session.accuracyMeters,
      updatedAtMs: session.updatedAtMs,
      expiresAtMs: session.expiresAtMs,
    });
  });

  router.patch('/:shareId', (req, res) => {
    const parsed = UpdateShareSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid update payload.' } });
      return;
    }
    const session = sessions.get(req.params.shareId);
    if (!session || session.revoked || Date.now() >= session.expiresAtMs) {
      res.status(410).json({ error: { code: 'SESSION_ENDED', message: 'Session expired or revoked.' } });
      return;
    }
    if (hashToken(parsed.data.revokeToken) !== session.revokeTokenHash) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Invalid revoke token.' } });
      return;
    }

    session.latitude = parsed.data.latitude;
    session.longitude = parsed.data.longitude;
    session.accuracyMeters = parsed.data.accuracyMeters ?? null;
    session.updatedAtMs = Date.now();
    res.json({ status: 'updated', updatedAtMs: session.updatedAtMs });
  });

  router.post('/:shareId/revoke', (req, res) => {
    const parsed = RevokeShareSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'revokeToken required.' } });
      return;
    }
    const session = sessions.get(req.params.shareId);
    if (!session) {
      res.json({ status: 'revoked' });
      return;
    }
    if (hashToken(parsed.data.revokeToken) !== session.revokeTokenHash) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Invalid revoke token.' } });
      return;
    }
    session.revoked = true;
    res.json({ status: 'revoked' });
  });

  return router;
}
