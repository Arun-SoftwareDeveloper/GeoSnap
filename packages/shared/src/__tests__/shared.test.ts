import { describe, it, expect } from 'vitest';
import {
  evaluateLocationIntegrity,
  formatDecimalDegrees,
  formatDMS,
  formatCardinalDirection,
  buildPhotoFilename,
  formatBytes,
  ReleaseRecordSchema,
  getLatestApprovedRelease,
} from '../index';

describe('LocationIntegrityEvaluator', () => {
  const now = 1_765_500_000_000;

  it('returns UNAVAILABLE when fix is null', () => {
    const res = evaluateLocationIntegrity(null, now);
    expect(res.status).toBe('UNAVAILABLE');
    expect(res.isVerifiedEligible).toBe(false);
  });

  it('returns FRESH when age <= 15s and accuracy <= 25m', () => {
    const res = evaluateLocationIntegrity(
      {
        latitude: 37.7749,
        longitude: -122.4194,
        altitudeMeters: 15,
        accuracyMeters: 8,
        compassBearing: 180,
        timestampMs: now - 5000,
      },
      now,
    );
    expect(res.status).toBe('FRESH');
    expect(res.isVerifiedEligible).toBe(true);
  });

  it('returns APPROXIMATE and never marks verified when accuracy is 60m', () => {
    const res = evaluateLocationIntegrity(
      {
        latitude: 37.7749,
        longitude: -122.4194,
        altitudeMeters: null,
        accuracyMeters: 60,
        compassBearing: null,
        timestampMs: now - 2000,
      },
      now,
    );
    expect(res.status).toBe('APPROXIMATE');
    expect(res.isVerifiedEligible).toBe(false);
  });

  it('returns STALE when fix is older than 15s', () => {
    const res = evaluateLocationIntegrity(
      {
        latitude: 37.7749,
        longitude: -122.4194,
        altitudeMeters: 10,
        accuracyMeters: 5,
        compassBearing: 90,
        timestampMs: now - 30_000,
      },
      now,
    );
    expect(res.status).toBe('STALE');
    expect(res.isVerifiedEligible).toBe(false);
  });
});

describe('Coordinate & File Formatting', () => {
  it('formats Decimal Degrees and DMS accurately', () => {
    expect(formatDecimalDegrees(37.7749, -122.4194, 4)).toBe('37.7749° N, 122.4194° W');
    expect(formatDMS(37.7749, -122.4194)).toContain('37°46\'');
  });

  it('formats cardinal directions', () => {
    expect(formatCardinalDirection(0)).toBe('0° N');
    expect(formatCardinalDirection(90)).toBe('90° E');
    expect(formatCardinalDirection(225)).toBe('225° SW');
    expect(formatCardinalDirection(null)).toBe('--');
  });

  it('builds deterministic safe filenames', () => {
    const name = buildPhotoFilename(Date.UTC(2026, 11, 12, 10, 5, 30), '../abc!123');
    expect(name).toBe('geosnap_20261212_100530_abc123.jpg');
  });

  it('formats byte sizes cleanly', () => {
    expect(formatBytes(28_450_120)).toBe('27.1 MB');
  });
});

describe('Release Manifest Validation', () => {
  it('validates HTTPS release record and selects latest versionCode', () => {
    const record = {
      product: 'GeoSnap' as const,
      platform: 'android' as const,
      channel: 'stable' as const,
      version: '1.0.0',
      versionCode: 1,
      minimumOS: 'Android 10',
      releaseDate: '2026-12-12',
      downloadUrl: 'https://downloads.geosnap.app/android/geosnap-1.0.0.apk',
      sha256: 'a'.repeat(64),
      fileSizeBytes: 28_450_120,
      releaseNotes: ['Initial release'],
    };
    expect(ReleaseRecordSchema.safeParse(record).success).toBe(true);

    const latest = getLatestApprovedRelease({
      product: 'GeoSnap',
      platform: 'android',
      releases: [
        record,
        { ...record, version: '1.1.0', versionCode: 2 },
      ],
    });
    expect(latest?.versionCode).toBe(2);
  });

  it('rejects non-HTTPS downloadUrl', () => {
    const res = ReleaseRecordSchema.safeParse({
      product: 'GeoSnap',
      platform: 'android',
      channel: 'stable',
      version: '1.0.0',
      versionCode: 1,
      minimumOS: 'Android 10',
      releaseDate: '2026-12-12',
      downloadUrl: 'http://insecure.example.com/app.apk',
      sha256: 'a'.repeat(64),
      fileSizeBytes: 1000,
      releaseNotes: ['Test'],
    });
    expect(res.success).toBe(false);
  });
});
