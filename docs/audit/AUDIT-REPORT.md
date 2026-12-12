# GeoSnap — Complete Application Audit Report

**Audit Date:** 2026-12-12  
**Scope:** Full monorepo (`packages/shared`, `apps/mobile`, `apps/web`, `apps/api`, `releases/`, `.github/workflows/`)  

---

## 1. Executive Summary

GeoSnap has a solid TypeScript monorepo foundation with working unit/integration tests for shared logic, backend APIs, onboarding/permission state managers, and a 12-page Next.js product website. However, several **critical and high-severity engineering gaps** must be resolved before internal/field testing:

1. **GPS Validation & Bridge Gaps (Critical):** `evaluateLocationIntegrity` lacks coordinate range validation (`[-90,90]`, `[-180,180]`), future-timestamp rejection, Haversine jump detection, and configurable accuracy presentation bands (`0–10m`, `10–30m`, `30–100m`, `>100m`). `CameraScreen.tsx` is not yet wired to a live `LocationService` subscribing to `GeoSnapLocationModule.kt`.
2. **Capture-to-EXIF Pipeline Gap (Critical):** `CameraScreen.handleCapture()` does not invoke `GeoSnapExifModule.writeGpsMetadata()` or separate clean originals from watermarked outputs, nor does it store separate capture/fix/save timestamps.
3. **Mock-Location Signal Missing (High):** `GeoSnapLocationModule.kt` does not read `Location.isMock()` / `isFromMockProvider`.
4. **Reverse Geocoding Missing (High):** No optional, offline-safe `ReverseGeocodingService` exists yet.
5. **Privacy Strip-on-Export Missing (Medium):** No user setting/action to strip EXIF location metadata when sharing/exporting.
6. **Brand Palette Alignment (Medium):** `tokens.ts` and `tailwind.config.ts` use `#0B0F14` / `#0EA5E9` instead of the specified Midnight Navy (`#101B2D`), Deep Blue (`#183B56`), Electric Teal (`#19D3C5`), and Cyan (`#45C6F2`).
7. **Deprecated SQLite Package (Medium):** `apps/mobile/package.json` references `react-native-quick-sqlite` (deprecated).
8. **Native Toolchains Unavailable Locally (Blocker for Binary Verification):** No JDK, Android SDK, or macOS/Xcode on this host; Android APK/AAB and iOS IPA builds are **NOT VERIFIED** on hardware.

---

## 2. Priority Matrix

| ID | Severity | Area | Summary | Status |
| :--- | :--- | :--- | :--- | :--- |
| AUD-01 | Critical | GPS | Coordinate bounds, future timestamp, jump detection, accuracy bands missing | Open -> Fixing in Phase 3 |
| AUD-02 | Critical | GPS / Mobile | `LocationService.ts` bridge to `GeoSnapLocationModule.kt` missing | Open -> Fixing in Phase 3 |
| AUD-03 | Critical | Camera / EXIF | `CameraScreen` does not invoke EXIF writer or separate original vs watermarked | Open -> Fixing in Phase 3 |
| AUD-04 | High | GPS | `isMockProvider` signal missing in `GeoSnapLocationModule.kt` | Open -> Fixing in Phase 3 |
| AUD-05 | High | GPS | Optional `ReverseGeocodingService` with offline fallback missing | Open -> Fixing in Phase 4 |
| AUD-06 | Medium | Privacy | Strip-location-on-export setting missing | Open -> Fixing in Phase 4 |
| AUD-07 | Medium | Design | Brand palette (`#101B2D`, `#183B56`, `#19D3C5`, `#45C6F2`) alignment | Open -> Fixing in Phase 5 |
| AUD-08 | Medium | Website | `/pricing` page & entitlement service contract missing | Open -> Fixing in Phase 6 |
| AUD-09 | Medium | Mobile Deps | `react-native-quick-sqlite` deprecated | Documented -> Phase 6 |
| AUD-10 | Blocker | Native Builds | No JDK/Android SDK/Xcode on host; iOS native dir not yet generated | External Dependency |
