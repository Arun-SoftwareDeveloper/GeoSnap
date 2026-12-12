# GeoSnap — Technical Debt Register

**Last Audited:** 2026-12-12  

| ID | Affected File / Component | Description | Severity | Recommended Correction |
| :--- | :--- | :--- | :--- | :--- |
| TD-01 | `apps/mobile/package.json` | Uses deprecated `react-native-quick-sqlite` | Medium | Migrate to `react-native-nitro-sqlite` or `op-sqlite` when native Android/iOS project is compiled |
| TD-02 | `apps/mobile/src/services/StorageService.ts` | Defaults to `InMemoryStorage` until native `@react-native-async-storage/async-storage` is wired at app entry | High | Wire AsyncStorage/MMKV adapter in `App.tsx` for production builds |
| TD-03 | `apps/mobile/ios/` | iOS native Swift modules (`CLLocationManager`, `ImageIO` EXIF) not yet created | High | Create Swift native modules when macOS/Xcode build environment is available |
| TD-04 | `apps/web/src/components/LiveWatermarkPreview.tsx` | Uses static sample coordinates (`37.774929, -122.419416`) for marketing preview | Low | Clearly label as interactive demo preview on website (never used in mobile app) |
| TD-05 | `apps/api/src/routes/releases.ts` | No authenticated `POST /releases` admin endpoint for CI to publish manifests to MongoDB | Medium | Add RBAC-protected release publish endpoint with `RELEASE_ADMIN_TOKEN` |
