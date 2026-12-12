# GeoSnap — Software Architecture

**Last Updated:** 2026-12-12  

---

## 1. Repository Structure (Monorepo)

```text
geosnap/
├── apps/
│   ├── mobile/          # React Native + TypeScript (Android & iOS)
│   ├── web/             # Next.js + TypeScript + Tailwind CSS
│   └── api/             # Node.js + Express + TypeScript + MongoDB
├── packages/
│   └── shared/          # Shared TypeScript types, Zod schemas, release manifest & GPS formatters
├── releases/            # Central release manifests (android.json, ios.json)
├── docs/                # Complete engineering, product, and release documentation
└── .github/workflows/   # CI/CD pipelines for web, api, mobile tests, and Android release
```

---

## 2. Mobile Architecture (`apps/mobile`)

### 2.1 Selected Stack & Libraries
- **Framework:** React Native + TypeScript (strict mode)
- **Navigation:** `@react-navigation/native` + `@react-navigation/native-stack` + `@react-navigation/bottom-tabs`
- **State Management:** `zustand` (lightweight, modular stores: `cameraStore`, `locationStore`, `watermarkStore`, `galleryStore`, `settingsStore`)
- **Animations & Gestures:** `react-native-reanimated`, `react-native-gesture-handler`
- **Camera:** `react-native-vision-camera` (CameraX on Android, AVFoundation on iOS)
- **Location & Compass:** Native Kotlin `FusedLocationProviderClient` / iOS `CLLocationManager` bridge (or `react-native-vision-camera-location` + native compass heading module)
- **Local Database:** `react-native-quick-sqlite` / `op-sqlite` (fast synchronous/async SQLite)
- **Secure Storage:** `react-native-keychain` (backed by Android Keystore & iOS Keychain)
- **Image & EXIF Processing:** Native Android `ExifInterface` + Bitmap/Canvas compositor; iOS `CoreGraphics` + `ImageIO`

### 2.2 Layered Module Design
- `src/features/onboarding/` — Progressive permission & privacy flow
- `src/features/camera/` — Viewfinder, zoom/focus/exposure controls, interruption recovery
- `src/features/location/` — GPS acquisition, accuracy/freshness classifier, coordinate formatters (DD/DMS/UTM)
- `src/features/watermark/` — Template engine (6 templates), live preview overlay, designer controls
- `src/features/imaging/` — Atomic file saving, non-destructive original preservation, EXIF writer
- `src/features/gallery/` — Local SQLite queries, filters, map view, batch export/share
- `src/theme/` — Design tokens, dark/light theme provider, tablet responsive breakpoints

---

## 3. Website Architecture (`apps/web`)

- **Framework:** Next.js App Router + TypeScript
- **Styling:** Tailwind CSS + shared GeoSnap design tokens
- **Motion:** Framer Motion (subtle, accessible, `prefers-reduced-motion` compliant)
- **Pages:** Home, Features, How It Works, Templates, Use Cases, Screenshots, Download, FAQ, Privacy Policy, Terms, Contact, Release Notes.

---

## 4. Backend Architecture (`apps/api`)

- **Runtime:** Node.js + Express.js + TypeScript
- **Database:** MongoDB + Mongoose
- **Validation:** Zod request/response schemas shared via `packages/shared`
- **Security Middleware:** `helmet`, strict `cors`, `express-rate-limit`, structured JSON logger (with PII/coordinate redaction)
