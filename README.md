# GeoSnap

**Capture the moment. Prove the place.**

Enterprise-grade, privacy-first GPS photography and field documentation platform for Android, iOS (architected), Web, and Backend services.

---

## Monorepo Structure

- `packages/shared` (`@geosnap/shared`) — WGS84 validation, GPS integrity & accuracy bands, Haversine jump detection, 13-language Indian localization (`en-IN` + 12 regional scripts + Urdu RTL), Light/Dark design tokens, watermark templates, and Zod release manifest schemas.
- `apps/mobile` (`@geosnap/mobile`) — React Native + TypeScript mobile app with VisionCamera (`CameraX`), native Android Kotlin modules (`GeoSnapLocationModule.kt`, `GeoSnapExifModule.kt`), centralized onboarding/theme/language/permission services, and local gallery/imaging services.
- `apps/web` (`@geosnap/web`) — Next.js 15 + Tailwind CSS + Framer Motion product website & verified release download portal (14 routes).
- `apps/api` (`@geosnap/api`) — Node.js + Express + TypeScript + Mongoose + Zod release manifest & contact API.
- `releases/` — Central release manifests (`android.json`, `ios.json`).

---

## Development & Testing Commands

```bash
# Install workspace dependencies (shared, api, web)
npm install

# Build & test shared core
npm run build:shared
npm run test:shared

# Test & build backend API
npm run test:api
npm run build:api

# Run mobile service unit tests
npx vitest run apps/mobile/src/services/__tests__

# Build & start product website
npm run build:web
npm run start --workspace=@geosnap/web
```

---

## Required External Dependencies for Full Release

- **Android Binary Builds:** JDK 17, Android SDK (API 36), Gradle, and release keystore secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`).
- **iOS Binary Builds:** macOS + Xcode + Apple Developer Program account.
- **Production Backend:** `MONGODB_URI`, `CORS_ORIGIN`, `RELEASE_ADMIN_TOKEN`, and HTTPS artifact storage.
