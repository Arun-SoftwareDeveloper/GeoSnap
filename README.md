# GeoSnap

**Capture the moment. Prove the place.**

[![Android Dev APK](https://github.com/Arun-SoftwareDeveloper/GeoSnap/actions/workflows/android-dev-apk.yml/badge.svg)](https://github.com/Arun-SoftwareDeveloper/GeoSnap/actions/workflows/android-dev-apk.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React Native](https://img.shields.io/badge/React%20Native-0.76-61DAFB?logo=react&logoColor=black)](https://reactnative.dev/)
[![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![Kotlin](https://img.shields.io/badge/Android-Kotlin%20Native%20Modules-7F52FF?logo=kotlin&logoColor=white)](https://kotlinlang.org/)

GeoSnap is an **enterprise-grade, privacy-first GPS photography and field documentation platform** engineered for construction teams, field inspectors, surveyors, delivery operations, and travellers.

Unlike basic camera apps that only show coordinates on screen, GeoSnap **burns verifiable location metadata, a mini-map card, address, coordinates, and local timestamp directly into the captured JPEG pixels** alongside standard **EXIF GPS metadata** — so every shared photo proves where and when it was taken.

---

## Download Latest Android APK

| Distribution Channel | File | Notes |
|---|---|---|
| **GitHub Releases (Direct APK)** | [`geosnap.apk`](https://github.com/Arun-SoftwareDeveloper/GeoSnap/releases/download/latest-dev/geosnap.apk) | Standalone `arm64-v8a` APK with embedded JS bundle |
| **GitHub Releases (Zipped)** | [`geosnap-android-latest.zip`](https://github.com/Arun-SoftwareDeveloper/GeoSnap/releases/download/latest-dev/geosnap-android-latest.zip) | Compressed archive containing `geosnap.apk` + checksums |
| **Checksums & Releases** | [`releases/SHA256.txt`](releases/SHA256.txt) · [GitHub Releases](https://github.com/Arun-SoftwareDeveloper/GeoSnap/releases) | Full release history & SHA-256 verification |

---

## Engineering Highlights

- **Native Android Kotlin Bridge (`apps/mobile/android`):**
  - `GeoSnapMediaModule.kt`: Hardware-safe upright EXIF orientation decoding, Canvas 2-column GPS watermark compositing (mini-map tile with compass cone + location card + GeoSnap brand badge), `MediaStore` `Pictures/GeoSnap` saving, and `FileProvider` `content://` URI sharing.
  - `GeoSnapLocationModule.kt`: Google Play Services `FusedLocationProviderClient` integration, mock-provider detection, location-services state checks, duplicate-callback protection, and native Android `Geocoder` reverse geocoding.
  - `GeoSnapExifModule.kt`: Embedded EXIF GPS latitude/longitude, altitude, compass bearing, and capture timestamp writing.
- **Honest GPS Integrity Engine (`packages/shared/src/location.ts`):**
  - Strict WGS84 coordinate bounds checking, future-timestamp rejection, negative-accuracy filtering, Haversine geodesic jump detection, and transparent accuracy bands (`HIGH_ACCURACY`, `GOOD_ACCURACY`, `LIMITED_ACCURACY`, `LOW_ACCURACY`, `STALE`, `UNAVAILABLE`). Never fabricates coordinates.
- **Production Camera Lifecycle (`apps/mobile/src/features/camera`):**
  - `react-native-vision-camera` v4 (`CameraX`) with hardware-clamped Zoom & Exposure (EV), Rear/Front flip, Flash (`Auto`/`On`/`Off`), 3×3 Grid, Capture Timer (`0s`/`3s`/`5s`/`10s`), explicit state machine (`IDLE → CAPTURING → PROCESSING → PREVIEW`), and instant Save-and-Return-to-Camera workflow.
- **13-Language Indian Localization & RTL Support (`packages/shared/src/i18n`):**
  - Full translation coverage across `en-IN`, Hindi (`hi`), Tamil (`ta`), Telugu (`te`), Kannada (`kn`), Malayalam (`ml`), Bengali (`bn`), Marathi (`mr`), Gujarati (`gu`), Punjabi (`pa`), Odia (`or`), Urdu (`ur` with RTL layout), and Assamese (`as`).
- **Centralized Design System & Persistent Storage:**
  - Light / Dark / System Default themes with zero-flash startup and centralized tokens (`tokens.ts`), custom `react-native-svg` iconography & tour illustrations, and persistent `@react-native-async-storage/async-storage` gallery, projects, onboarding, and preference storage.
- **Full-Stack Monorepo:**
  - **Mobile (`apps/mobile`):** React Native 0.76 + TypeScript + Zustand + React Navigation + Reanimated.
  - **Web Portal (`apps/web`):** Next.js 15 + Tailwind CSS + Framer Motion product site & download portal.
  - **Backend API (`apps/api`):** Node.js + Express + TypeScript + Mongoose + Zod validation + time-limited revocable live-location sharing endpoints (`/api/v1/location-shares`).

---

## System Architecture

```mermaid
flowchart LR
  subgraph Mobile["Android Mobile App (React Native + Kotlin)"]
    Cam["VisionCamera (CameraX)"] --> Bridge["Native Kotlin Bridge"]
    GPS["FusedLocationProvider + Geocoder"] --> Integrity["@geosnap/shared GPS Integrity"]
    Integrity --> Bridge
    Bridge --> Media["GeoSnapMediaModule (JPEG Watermark + EXIF + MediaStore)"]
    Media --> Store["Zustand + AsyncStorage Gallery"]
  end
  subgraph Cloud["Web & API"]
    Web["Next.js 15 Portal"] --> API["Express + Zod API"]
    Mobile -.->|Optional Live Share| API
  end
```

---

## Monorepo Structure

```text
geosnap/
├── apps/
│   ├── mobile/          # React Native + TypeScript + Native Android Kotlin modules
│   ├── web/             # Next.js 15 + Tailwind CSS + Framer Motion website
│   └── api/             # Express + TypeScript + Zod + Mongoose backend API
├── packages/
│   └── shared/          # @geosnap/shared (GPS validation, i18n, theme tokens, watermark schemas)
├── releases/            # Release manifests (android.json, ios.json) & latest zipped APK
├── docs/                # Architecture, GPS engineering, iconography & QA sign-off reports
└── .github/workflows/   # Automated CI tests, dev APK builds & release publishing
```

---

## Development & Verification Commands

```bash
# Install workspace dependencies (shared, api, web)
npm install

# Build & test shared core (22 tests)
npm run build:shared
npm run test:shared

# Test mobile services & state machine (16 tests)
npx vitest run apps/mobile/src

# Test & build backend API (5 tests)
npm run test:api
npm run build:api

# Type-check mobile app
cd apps/mobile && npx tsc --noEmit

# Build standalone Android APK locally
cd apps/mobile/android
gradle assembleDebug --no-daemon -PreactNativeArchitectures=arm64-v8a
```

---

## Engineering & QA Documentation

- [Existing Architecture](docs/EXISTING_ARCHITECTURE.md)
- [GPS Accuracy Engineering](docs/GPS_ACCURACY_ENGINEERING.md)
- [Production Readiness Audit](docs/PRODUCTION_READINESS_AUDIT.md)
- [Iconography & Content Audit](docs/ICONOGRAPHY_AND_CONTENT_AUDIT.md)
- [QA Sign-Off Report](docs/QA_SIGNOFF_REPORT.md)
