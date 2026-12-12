import { z } from 'zod';

export const ReleasePlatformSchema = z.enum(['android', 'ios']);
export const ReleaseChannelSchema = z.enum(['stable', 'beta']);

export const ReleaseRecordSchema = z.object({
  product: z.literal('GeoSnap'),
  platform: ReleasePlatformSchema,
  channel: ReleaseChannelSchema,
  version: z.string().regex(/^\d+\.\d+\.\d+(-[a-zA-Z0-9.-]+)?$/, 'Invalid semantic version'),
  versionCode: z.number().int().positive(),
  minimumOS: z.string().min(3),
  releaseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD'),
  downloadUrl: z.string().url().refine((u) => u.startsWith('https://'), {
    message: 'Release downloadUrl must use HTTPS',
  }),
  sha256: z.string().regex(/^[a-fA-F0-9]{64}$/, 'Expected 64-char SHA-256 hex digest'),
  fileSizeBytes: z.number().int().positive(),
  releaseNotes: z.array(z.string().min(1)).min(1),
});

export const ReleaseManifestSchema = z.object({
  product: z.literal('GeoSnap'),
  platform: ReleasePlatformSchema,
  releases: z.array(ReleaseRecordSchema),
});

export type ReleaseRecord = z.infer<typeof ReleaseRecordSchema>;
export type ReleaseManifest = z.infer<typeof ReleaseManifestSchema>;

export function getLatestApprovedRelease(
  manifest: ReleaseManifest,
  channel: 'stable' | 'beta' = 'stable',
): ReleaseRecord | null {
  const matching = manifest.releases.filter((r) => r.channel === channel);
  if (matching.length === 0) return null;
  return [...matching].sort((a, b) => b.versionCode - a.versionCode)[0] ?? null;
}
