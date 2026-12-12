# GeoSnap — Bug Report

**Last Audited:** 2026-12-12  

| ID | Component | Problem Description | Root Cause | Severity | Impact |
| :--- | :--- | :--- | :--- | :--- | :--- |
| BUG-01 | `packages/shared/src/location.ts` | `evaluateLocationIntegrity` accepts `latitude: 999` or `timestampMs` in the future as `FRESH` | Missing geographic range (`[-90,90]`, `[-180,180]`) and future-timestamp checks | Critical | Invalid coordinates could be marked Fresh |
| BUG-02 | `apps/mobile/src/features/camera/CameraScreen.tsx` | `handleCapture` sets `originalUri` and `watermarkedUri` to the same `photo.path` and never calls `GeoSnapExif` | Capture-to-EXIF/imaging pipeline not wired | Critical | Photos saved without injected EXIF GPS metadata |
| BUG-03 | `apps/mobile/src/features/camera/CameraScreen.tsx` | `currentFix` in Zustand store is never populated by a live native location stream | Missing `LocationService.ts` bridging `GeoSnapLocationModule.kt` | Critical | Viewfinder shows `Location Unavailable` even when permission is granted |
| BUG-04 | `apps/mobile/src/store/useGeoSnapStore.ts` | `preserveOriginal` and `coordinateFormat` are persisted on write but not hydrated on app start | `useHydrateApp` does not hydrate store preferences | Medium | Settings reset to defaults on restart |
