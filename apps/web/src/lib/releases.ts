import fs from 'node:fs/promises';
import path from 'node:path';
import {
  ReleaseManifestSchema,
  getLatestApprovedRelease,
  type ReleaseRecord,
} from '@geosnap/shared';

export async function getLatestReleaseForPlatform(
  platform: 'android' | 'ios',
  channel: 'stable' | 'beta' = 'stable',
): Promise<ReleaseRecord | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl) {
    try {
      const res = await fetch(
        `${apiUrl}/api/v1/releases/latest?platform=${platform}&channel=${channel}`,
        { next: { revalidate: 60 } },
      );
      if (res.ok) {
        const data = (await res.json()) as { release?: ReleaseRecord };
        return data.release ?? null;
      }
    } catch {
      // Fallback to local manifest
    }
  }

  try {
    const manifestPath = path.resolve(process.cwd(), '../../releases', `${platform}.json`);
    const raw = await fs.readFile(manifestPath, 'utf8');
    const parsed = ReleaseManifestSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;
    return getLatestApprovedRelease(parsed.data, channel);
  } catch {
    return null;
  }
}

export async function getAllReleasesForPlatform(
  platform: 'android' | 'ios',
): Promise<ReleaseRecord[]> {
  try {
    const manifestPath = path.resolve(process.cwd(), '../../releases', `${platform}.json`);
    const raw = await fs.readFile(manifestPath, 'utf8');
    const parsed = ReleaseManifestSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return [];
    return [...parsed.data.releases].sort((a, b) => b.versionCode - a.versionCode);
  } catch {
    return [];
  }
}
