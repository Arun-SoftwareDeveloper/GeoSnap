# GeoSnap — GPS & Location Accuracy Audit

**Last Audited:** 2026-12-12  

---

## Critical Findings

1. **Missing Coordinate Range & Sanity Checks (`packages/shared/src/location.ts`):**
   - `evaluateLocationIntegrity` checks `Number.isFinite`, but does not reject `latitude < -90 || latitude > 90`, `longitude < -180 || longitude > 180`, negative `accuracyMeters`, or future `timestampMs`.
2. **Missing Accuracy Presentation Bands (Section 4.3):**
   - Product requires configurable presentation bands (`ACQUIRING`, `HIGH_ACCURACY` 0–10m, `GOOD_ACCURACY` 10–30m, `LIMITED_ACCURACY` 30–100m, `LOW_ACCURACY` >100m, `APPROXIMATE`, `STALE`, `UNAVAILABLE`) and explicit display of actual accuracy radius (`±8 m`).
3. **Missing Geodesic Distance & Jump Detection (Section 4.4 & 4.6):**
   - No Haversine calculation or impossible-velocity jump check exists yet.
4. **Missing Mock-Location Signal (`GeoSnapLocationModule.kt`):**
   - Android `Location.isMock()` (API 31+) / `isFromMockProvider` is not recorded on `GpsFix`.
5. **Missing JS Location Service & Reverse Geocoding:**
   - `LocationService.ts` (subscribing to `GeoSnapLocationUpdate`) and `ReverseGeocodingService.ts` (optional, offline-safe) are not yet implemented.
6. **Hardware Verification Status:**
   - **NOT VERIFIED** on physical Android/iOS hardware (no JDK/Android SDK/macOS device on host).
