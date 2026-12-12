# GeoSnap — Known Issues & External Blockers

**Last Updated:** 2026-12-12  

1. **Android Binary Compilation Not Executed Locally:** Host lacks JDK 17 and Android SDK (`API 36`).
2. **iOS Native Project Not Generated:** Host is Windows; `apps/mobile/ios/` requires macOS + Xcode + CocoaPods.
3. **Deprecated SQLite Dependency:** `apps/mobile/package.json` still lists `react-native-quick-sqlite` (migrate to `react-native-nitro-sqlite` before native SQLite binding).
4. **Reverse Geocoding Provider:** `ReverseGeocodingService` defaults to offline-safe unavailable state until a platform/API geocoder handler is bound.
