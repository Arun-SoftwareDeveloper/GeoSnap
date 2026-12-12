# GeoSnap — System Design

**Last Updated:** 2026-12-12  

---

## 1. High-Level Ecosystem

GeoSnap consists of three decoupled, independently deployable subsystems:

1. **GeoSnap Mobile App (`apps/mobile`)** — React Native + TypeScript (Android primary, iOS supported). Operates **100% offline-first** for camera capture, GPS acquisition, watermark rendering, EXIF injection, and local SQLite gallery storage.
2. **GeoSnap Product Website (`apps/web`)** — Next.js + TypeScript + Tailwind CSS. Serves product marketing, documentation, privacy/legal pages, and the verified Android/iOS download experience.
3. **GeoSnap Backend & Release Service (`apps/api`)** — Node.js + Express + TypeScript + MongoDB. Manages versioned release manifests, checksums, contact/feedback submissions, and (opt-in) future encrypted cloud backup & team sync.

---

## 2. Core Data Flows

### 2.1 Offline-First Photo Capture Flow
1. User opens Camera -> `LocationService` subscribes to `FusedLocationProvider` (Android) / `CoreLocation` (iOS) + magnetometer compass.
2. `LocationIntegrityEvaluator` classifies each fix into `FRESH`, `APPROXIMATE`, `STALE`, or `UNAVAILABLE` based on age, horizontal accuracy (meters), and permission state.
3. User taps Shutter -> `CameraService` captures full-resolution JPEG via CameraX (`react-native-vision-camera`) / AVFoundation.
4. `ImagePipeline` saves the original file atomically (if enabled), injects EXIF GPS + timestamp metadata (`ExifInterface` / ImageIO), and composites the selected watermark template onto the output copy.
5. `GalleryRepository` records the photo metadata, location state, file paths, and project collection ID in local SQLite.

### 2.2 Release & Download Flow
1. GitHub Actions builds, tests, signs (Android Release Keystore), and computes `SHA-256` for the APK/AAB.
2. Release artifact is uploaded to HTTPS storage; release metadata is published to `releases/manifest.json` and/or `GET /api/v1/releases/latest?platform=android&channel=stable`.
3. Website `/download` fetches the latest stable manifest, displays version, date, size, minimum OS, release notes, SHA-256 checksum, and installation guide, and links directly to the verified HTTPS APK.
