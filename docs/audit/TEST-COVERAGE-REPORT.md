# GeoSnap — Test Coverage Report

**Last Audited:** 2026-12-12  

---

## Current Automated Test Baseline

| Package | Test Suite | Executed Tests | Status |
| :--- | :--- | :--- | :--- |
| `@geosnap/shared` | `shared.test.ts`, `i18n-and-theme.test.ts` | 16 | **16/16 Passed** |
| `@geosnap/mobile` | `services.test.ts`, `imaging-and-gallery.test.ts` | 8 | **8/8 Passed** |
| `@geosnap/api` | `api.test.ts` | 4 | **4/4 Passed** |
| `@geosnap/web` | Production build (`next build`) | 13 routes | **Compiled & Built** |
| **Android Emulator / Device** | Native CameraX, FusedLocation, APK install | 0 | **NOT VERIFIED** (no JDK/Android SDK on host) |
| **iOS Simulator / Device** | AVFoundation, CoreLocation, TestFlight | 0 | **NOT VERIFIED** (no macOS/Xcode on host) |
