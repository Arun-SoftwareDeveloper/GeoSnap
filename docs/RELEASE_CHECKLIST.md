# GeoSnap — Public Release Checklist

1. [x] Shared core unit tests pass (`npm run test:shared`).
2. [x] Mobile service unit tests pass (`vitest run apps/mobile/src/services/__tests__`).
3. [x] Backend API tests and TypeScript build pass (`npm run test:api && npm run build:api`).
4. [x] Website production build passes (`npm run build:web`).
5. [ ] Install `apps/mobile` dependencies on Android build runner and compile signed Release APK + AAB (`android-release.yml`).
6. [ ] Verify APK signature (`apksigner verify`) and publish SHA-256 checksum to `releases/android.json`.
7. [ ] Execute physical Android phone & tablet camera + GPS field tests.
8. [ ] Complete Google Play Data Safety & Privacy Policy submission.
9. [ ] Build iOS archive on `macos-latest` / Xcode and submit to TestFlight / App Store.
