import { describe, it, expect } from 'vitest';
import {
  calculateGeodesicDistanceMeters,
  detectUnexpectedLocationJump,
  evaluateLocationIntegrity,
  formatDecimalDegrees,
  formatDMS,
  isValidWgs84Coordinate,
  type GpsFix,
} from '../index';

describe('WGS84 Coordinate Validation & Boundaries', () => {
  it('accepts Equator, Prime Meridian, Date Line, and Polar coordinates', () => {
    expect(isValidWgs84Coordinate(0, 0)).toBe(true);
    expect(isValidWgs84Coordinate(51.4779, 0)).toBe(true);
    expect(isValidWgs84Coordinate(0, 180)).toBe(true);
    expect(isValidWgs84Coordinate(0, -180)).toBe(true);
    expect(isValidWgs84Coordinate(90, 0)).toBe(true);
    expect(isValidWgs84Coordinate(-90, 0)).toBe(true);

    expect(formatDecimalDegrees(0, 0, 2)).toBe('0.00° N, 0.00° E');
    expect(formatDMS(-33.8688, 151.2093)).toContain('S');
  });

  it('rejects out-of-range, NaN, and Infinite coordinates', () => {
    expect(isValidWgs84Coordinate(90.001, 0)).toBe(false);
    expect(isValidWgs84Coordinate(-91, 0)).toBe(false);
    expect(isValidWgs84Coordinate(0, 180.1)).toBe(false);
    expect(isValidWgs84Coordinate(Number.NaN, 77)).toBe(false);
    expect(isValidWgs84Coordinate(12, Number.POSITIVE_INFINITY)).toBe(false);
  });
});

describe('GPS Quality Bands, Future Timestamps & Mock Flagging', () => {
  const now = 1_765_500_000_000;

  it('classifies 0-10m as HIGH_ACCURACY, 10-30m as GOOD_ACCURACY, 30-100m as LIMITED_ACCURACY, >100m as LOW_ACCURACY', () => {
    const base: GpsFix = {
      latitude: 12.9716,
      longitude: 77.5946,
      altitudeMeters: 920,
      accuracyMeters: 5,
      compassBearing: 90,
      timestampMs: now - 1000,
    };

    expect(evaluateLocationIntegrity({ ...base, accuracyMeters: 5 }, now).qualityBand).toBe('HIGH_ACCURACY');
    expect(evaluateLocationIntegrity({ ...base, accuracyMeters: 20 }, now).qualityBand).toBe('GOOD_ACCURACY');
    expect(evaluateLocationIntegrity({ ...base, accuracyMeters: 55 }, now).qualityBand).toBe('LIMITED_ACCURACY');
    expect(evaluateLocationIntegrity({ ...base, accuracyMeters: 140 }, now).qualityBand).toBe('LOW_ACCURACY');
  });

  it('rejects future timestamps and negative accuracy', () => {
    const futureRes = evaluateLocationIntegrity(
      {
        latitude: 12.97,
        longitude: 77.59,
        altitudeMeters: null,
        accuracyMeters: 5,
        compassBearing: null,
        timestampMs: now + 60_000,
      },
      now,
    );
    expect(futureRes.status).toBe('UNAVAILABLE');

    const negAcc = evaluateLocationIntegrity(
      {
        latitude: 12.97,
        longitude: 77.59,
        altitudeMeters: null,
        accuracyMeters: -3,
        compassBearing: null,
        timestampMs: now - 1000,
      },
      now,
    );
    expect(negAcc.status).toBe('UNAVAILABLE');
  });

  it('flags mock-provider fixes and never marks them verified', () => {
    const res = evaluateLocationIntegrity(
      {
        latitude: 28.6139,
        longitude: 77.209,
        altitudeMeters: 216,
        accuracyMeters: 4,
        compassBearing: 0,
        timestampMs: now - 1000,
        isMockProvider: true,
      },
      now,
    );
    expect(res.isMockFlagged).toBe(true);
    expect(res.isVerifiedEligible).toBe(false);
  });
});

describe('Geodesic Distance & Jump Detection', () => {
  it('computes Haversine distance accurately and detects impossible jumps', () => {
    // Bengaluru to Chennai ~ 290 km
    const dist = calculateGeodesicDistanceMeters(12.9716, 77.5946, 13.0827, 80.2707);
    expect(dist).toBeGreaterThan(280_000);
    expect(dist).toBeLessThan(300_000);

    const f1: GpsFix = {
      latitude: 12.9716,
      longitude: 77.5946,
      altitudeMeters: null,
      accuracyMeters: 10,
      compassBearing: null,
      timestampMs: 1_000_000,
    };
    const f2Jump: GpsFix = {
      ...f1,
      latitude: 13.0827,
      longitude: 80.2707,
      timestampMs: 1_005_000, // 290 km in 5 seconds
    };
    expect(detectUnexpectedLocationJump(f1, f2Jump).isUnexpectedJump).toBe(true);

    const f2Drive: GpsFix = {
      ...f1,
      latitude: 12.9720,
      longitude: 77.5950,
      timestampMs: 1_010_000, // ~60m in 10s
    };
    expect(detectUnexpectedLocationJump(f1, f2Drive).isUnexpectedJump).toBe(false);
  });
});
