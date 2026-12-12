export type LocationStatus = 'FRESH' | 'APPROXIMATE' | 'STALE' | 'UNAVAILABLE';

export type LocationQualityBand =
  | 'ACQUIRING'
  | 'HIGH_ACCURACY'
  | 'GOOD_ACCURACY'
  | 'LIMITED_ACCURACY'
  | 'LOW_ACCURACY'
  | 'APPROXIMATE'
  | 'STALE'
  | 'UNAVAILABLE';

export type CoordinateFormat = 'DD' | 'DMS' | 'UTM';

export interface GpsFix {
  latitude: number;
  longitude: number;
  altitudeMeters: number | null;
  accuracyMeters: number | null;
  verticalAccuracyMeters?: number | null;
  compassBearing: number | null;
  speedMetersPerSec?: number | null;
  timestampMs: number;
  provider?: 'gps' | 'fused' | 'network' | 'unknown';
  isCoarseOnly?: boolean;
  isMockProvider?: boolean;
}

export interface LocationQualityConfig {
  maxAgeMs: number;
  highAccuracyMaxMeters: number;
  goodAccuracyMaxMeters: number;
  limitedAccuracyMaxMeters: number;
  maxFutureSkewMs: number;
}

export const DEFAULT_LOCATION_QUALITY_CONFIG: LocationQualityConfig = {
  maxAgeMs: 15_000,
  highAccuracyMaxMeters: 10,
  goodAccuracyMaxMeters: 30,
  limitedAccuracyMaxMeters: 100,
  maxFutureSkewMs: 5_000,
};

export interface LocationIntegrityResult {
  status: LocationStatus;
  qualityBand: LocationQualityBand;
  label: string;
  accuracyDisplay: string | null;
  isVerifiedEligible: boolean;
  isCachedFallback: boolean;
  isMockFlagged: boolean;
  ageMs: number | null;
  reason: string;
}

export const FRESH_MAX_AGE_MS = 15_000;
export const FRESH_MAX_ACCURACY_METERS = 30;
export const APPROXIMATE_MAX_ACCURACY_METERS = 150;

export function isValidWgs84Coordinate(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

/**
 * Computes geodesic distance between two WGS84 coordinates in meters (Haversine).
 */
export function calculateGeodesicDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6_371_000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Flags physically impossible location jumps (e.g. > 350 m/s, ~1260 km/h)
 * without rejecting normal driving, rail, or flight movement.
 */
export function detectUnexpectedLocationJump(
  prev: GpsFix,
  next: GpsFix,
  maxSpeedMetersPerSec = 350,
): { isUnexpectedJump: boolean; speedMetersPerSec: number } {
  const dtSec = (next.timestampMs - prev.timestampMs) / 1000;
  if (dtSec <= 0) {
    return { isUnexpectedJump: false, speedMetersPerSec: 0 };
  }
  const dist = calculateGeodesicDistanceMeters(
    prev.latitude,
    prev.longitude,
    next.latitude,
    next.longitude,
  );
  const speed = dist / dtSec;
  return {
    isUnexpectedJump: speed > maxSpeedMetersPerSec && dist > 500,
    speedMetersPerSec: speed,
  };
}

/**
 * Evaluates a GPS fix for validity, freshness, accuracy band, and mock-provider signal.
 * Never marks APPROXIMATE, STALE, UNAVAILABLE, or mock-flagged fixes as verified.
 */
export function evaluateLocationIntegrity(
  fix: GpsFix | null | undefined,
  nowMs: number = Date.now(),
  config: LocationQualityConfig = DEFAULT_LOCATION_QUALITY_CONFIG,
): LocationIntegrityResult {
  if (!fix || !isValidWgs84Coordinate(fix.latitude, fix.longitude)) {
    return {
      status: 'UNAVAILABLE',
      qualityBand: 'UNAVAILABLE',
      label: 'Location Unavailable',
      accuracyDisplay: null,
      isVerifiedEligible: false,
      isCachedFallback: false,
      isMockFlagged: false,
      ageMs: null,
      reason: 'No valid WGS84 GPS coordinates available.',
    };
  }

  if (fix.timestampMs > nowMs + config.maxFutureSkewMs || !Number.isFinite(fix.timestampMs)) {
    return {
      status: 'UNAVAILABLE',
      qualityBand: 'UNAVAILABLE',
      label: 'Invalid Timestamp',
      accuracyDisplay: null,
      isVerifiedEligible: false,
      isCachedFallback: false,
      isMockFlagged: Boolean(fix.isMockProvider),
      ageMs: null,
      reason: 'Location fix timestamp is invalid or in the future.',
    };
  }

  const accuracy = fix.accuracyMeters;
  if (accuracy !== null && (!Number.isFinite(accuracy) || accuracy < 0)) {
    return {
      status: 'UNAVAILABLE',
      qualityBand: 'UNAVAILABLE',
      label: 'Invalid Accuracy',
      accuracyDisplay: null,
      isVerifiedEligible: false,
      isCachedFallback: false,
      isMockFlagged: Boolean(fix.isMockProvider),
      ageMs: Math.max(0, nowMs - fix.timestampMs),
      reason: 'Reported horizontal accuracy is negative or invalid.',
    };
  }

  const ageMs = Math.max(0, nowMs - fix.timestampMs);
  const accuracyDisplay = accuracy !== null ? `±${Math.round(accuracy)} m` : null;
  const isMockFlagged = Boolean(fix.isMockProvider);

  if (ageMs > config.maxAgeMs) {
    return {
      status: 'STALE',
      qualityBand: 'STALE',
      label: 'Stale Location',
      accuracyDisplay,
      isVerifiedEligible: false,
      isCachedFallback: true,
      isMockFlagged,
      ageMs,
      reason: `Cached location fix is ${Math.round(ageMs / 1000)}s old.`,
    };
  }

  if (fix.isCoarseOnly || accuracy === null) {
    return {
      status: 'APPROXIMATE',
      qualityBand: 'APPROXIMATE',
      label: 'Approximate Location',
      accuracyDisplay,
      isVerifiedEligible: false,
      isCachedFallback: false,
      isMockFlagged,
      ageMs,
      reason: fix.isCoarseOnly
        ? 'Approximate (coarse) location permission only.'
        : 'Horizontal accuracy unknown.',
    };
  }

  if (accuracy > config.limitedAccuracyMaxMeters) {
    return {
      status: 'STALE',
      qualityBand: 'LOW_ACCURACY',
      label: 'Low Accuracy',
      accuracyDisplay,
      isVerifiedEligible: false,
      isCachedFallback: false,
      isMockFlagged,
      ageMs,
      reason: `Horizontal accuracy ${accuracyDisplay} exceeds ${config.limitedAccuracyMaxMeters}m.`,
    };
  }

  if (accuracy > config.goodAccuracyMaxMeters) {
    return {
      status: 'APPROXIMATE',
      qualityBand: 'LIMITED_ACCURACY',
      label: 'Limited Accuracy',
      accuracyDisplay,
      isVerifiedEligible: false,
      isCachedFallback: false,
      isMockFlagged,
      ageMs,
      reason: `Horizontal accuracy is ${accuracyDisplay}.`,
    };
  }

  if (accuracy > config.highAccuracyMaxMeters) {
    return {
      status: 'FRESH',
      qualityBand: 'GOOD_ACCURACY',
      label: 'Good Accuracy',
      accuracyDisplay,
      isVerifiedEligible: !isMockFlagged,
      isCachedFallback: false,
      isMockFlagged,
      ageMs,
      reason: `Locked within ${accuracyDisplay}.`,
    };
  }

  return {
    status: 'FRESH',
    qualityBand: 'HIGH_ACCURACY',
    label: 'High Accuracy',
    accuracyDisplay,
    isVerifiedEligible: !isMockFlagged,
    isCachedFallback: false,
    isMockFlagged,
    ageMs,
    reason: `High-precision lock within ${accuracyDisplay}.`,
  };
}

export function formatDecimalDegrees(latitude: number, longitude: number, precision = 6): string {
  const latHem = latitude >= 0 ? 'N' : 'S';
  const lonHem = longitude >= 0 ? 'E' : 'W';
  return `${Math.abs(latitude).toFixed(precision)}° ${latHem}, ${Math.abs(longitude).toFixed(precision)}° ${lonHem}`;
}

function toDmsComponent(value: number, posHem: string, negHem: string): string {
  const hem = value >= 0 ? posHem : negHem;
  const abs = Math.abs(value);
  const deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = ((minFloat - min) * 60).toFixed(2);
  return `${deg}°${String(min).padStart(2, '0')}'${sec.padStart(5, '0')}"${hem}`;
}

export function formatDMS(latitude: number, longitude: number): string {
  return `${toDmsComponent(latitude, 'N', 'S')} ${toDmsComponent(longitude, 'E', 'W')}`;
}

export function formatCardinalDirection(bearingDegrees: number | null | undefined): string {
  if (bearingDegrees === null || bearingDegrees === undefined || !Number.isFinite(bearingDegrees)) {
    return '--';
  }
  const normalized = ((bearingDegrees % 360) + 360) % 360;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
  const index = Math.round(normalized / 45) % 8;
  return `${Math.round(normalized)}° ${dirs[index]}`;
}
