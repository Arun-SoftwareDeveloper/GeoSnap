# GeoSnap — GPS Accuracy Engineering

**Last Updated:** 2026-12-12  

---

## 1. Architecture

- **Native Android:** `GeoSnapLocationModule.kt` wraps `FusedLocationProviderClient` (`PRIORITY_HIGH_ACCURACY`), prevents duplicate callbacks, and emits `latitude`, `longitude`, `altitudeMeters`, `accuracyMeters`, `compassBearing`, `speedMetersPerSec`, `timestampMs`, `provider`, and `isMockProvider`.
- **Shared Validation (`packages/shared/src/location.ts`):**
  - `isValidWgs84Coordinate`: Enforces `[-90, 90]` latitude and `[-180, 180]` longitude, rejecting `NaN`/`Infinity`.
  - `evaluateLocationIntegrity`: Configurable `LocationQualityConfig` (`maxAgeMs: 15000`, `highAccuracyMaxMeters: 10`, `goodAccuracyMaxMeters: 30`, `limitedAccuracyMaxMeters: 100`).
  - `calculateGeodesicDistanceMeters` & `detectUnexpectedLocationJump`: Haversine calculation flagging impossible velocity jumps (>350 m/s over >500m).
  - Never marks `APPROXIMATE`, `STALE`, `UNAVAILABLE`, or `isMockFlagged` fixes as verified.

---

## 2. Timestamp Separation

`CameraScreen.tsx` records separate UTC epoch timestamps on each `CapturedPhotoRecord`:
1. `capturedAtMs` (shutter press)
2. `locationFixTimestampMs` (GPS fix time)
3. `processedTimestampMs` (EXIF/post-capture processing)
4. `savedTimestampMs` (persistence completion)
