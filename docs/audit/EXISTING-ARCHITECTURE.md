# GeoSnap — Existing Architecture Snapshot

**Last Audited:** 2026-12-12  

---

## 1. Monorepo Layout

- `packages/shared` (`@geosnap/shared`): TypeScript types, Zod release schemas, `evaluateLocationIntegrity`, coordinate formatters (DD/DMS), 13-language Indian i18n dictionaries, and Light/Dark design tokens.
- `apps/mobile` (`@geosnap/mobile`): React Native `0.76.5` + TypeScript (`5.7.2`), React Navigation v7, Zustand v5, `react-native-vision-camera` v4.6.3, centralized onboarding/theme/language/permission services, and Android Kotlin native modules (`GeoSnapLocationModule.kt`, `GeoSnapExifModule.kt`).
- `apps/web` (`@geosnap/web`): Next.js `15.5.29` (App Router), React 19, Tailwind CSS, Framer Motion, 12 routes.
- `apps/api` (`@geosnap/api`): Express `4.21.2`, Mongoose `8.9.3`, Zod, Helmet, CORS, rate limiting, `/api/v1/health`, `/api/v1/releases`, `/api/v1/contact`.
- `releases/`: `android.json` and `ios.json` (currently empty arrays—no signed builds published).
