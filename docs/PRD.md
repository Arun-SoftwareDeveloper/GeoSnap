# GeoSnap — Product Requirements Document (PRD)

**Product Name:** GeoSnap  
**Tagline:** *Capture the moment. Prove the place.*  
**Version:** 1.0.0 (Phase 0 Baseline)  
**Last Updated:** 2026-12-12  

---

## 1. Executive Summary

GeoSnap is an enterprise-grade, privacy-first GPS photography and field documentation platform. It enables individuals, travellers, field technicians, surveyors, real estate professionals, and organisations to capture high-resolution photographs with verifiable location metadata, honest accuracy indicators, professional visual watermarks, and preserved EXIF GPS data.

Unlike ad-heavy consumer GPS camera clones or heavyweight enterprise field-service suites that lock basic capture behind expensive subscriptions, GeoSnap keeps essential camera, GPS, watermarking, and local gallery functionality **free, fast, offline-capable, and local-only by default**.

---

## 2. Target Platforms & Release Priority

1. **Android Smartphones & Tablets** *(First Production Release Target — Minimum Android 10 / API 29, Target API 36 per Google Play 2026 requirements)*
2. **iPhones & iPads** *(Architecturally supported from Day 1; delivered via TestFlight and Apple App Store)*
3. **Product & Release Website** *(Next.js + TypeScript + Tailwind CSS)*
4. **Backend & Release API** *(Node.js + Express + TypeScript + MongoDB)*

---

## 3. User Personas

| Persona | Primary Use Case | Key Pain Points Solved |
| :--- | :--- | :--- |
| **Field Engineer / Surveyor** | Site inspections, utility audits, construction progress | Honest GPS accuracy status, compass bearing, altitude, offline capture, non-destructive originals |
| **Delivery & Logistics Driver** | Proof of delivery at customer doorstep | Fast shutter, address + timestamp overlay, zero-clutter UI, quick share |
| **Real Estate Agent / Inspector** | Property condition reports, exterior/interior documentation | Branded watermark templates, custom logo, project folders, clean typography |
| **Traveller / Outdoor Explorer** | Geo-tagged travel memories with map & altitude | Privacy-first local storage, no ads, full-resolution photo preservation |
| **Enterprise Operations Lead** | Standardised field proof across teams | Consistent templates, optional encrypted cloud backup, audit-ready metadata |

---

## 4. Core Functional Requirements

### 4.1 Onboarding & Permissions
- Premium, calm onboarding explaining the GPS camera concept and privacy guarantees.
- Progressive permission requests: explain *why* Camera, Location, and Media Library permissions are needed before prompting.
- Users can proceed without optional permissions (e.g., capture photos without location if GPS is denied, with clear "Location Unavailable" state).

### 4.2 Camera Module
- Front and rear camera switching, flash (auto/on/off/torch), pinch/slider zoom, tap-to-focus, exposure compensation.
- Resolution presets (Max, High, Balanced) without unnecessary recompression.
- Portrait and landscape orientation support; tablet-specific adaptive controls.
- Live GPS watermark overlay preview in viewfinder.
- Camera interruption recovery (phone calls, backgrounding, thermal/hardware errors).

### 4.3 GPS & Location Integrity Module
- Capture: Latitude, Longitude, Altitude, Compass Bearing/Direction, Horizontal Accuracy (meters), Timestamp (ISO-8601 + local), Timezone, and reverse-geocoded Address/City/State/Country (when online or cached).
- **Mandatory Honesty States:**
  - `FRESH`: Fix age <= 15s and accuracy <= 25m.
  - `APPROXIMATE`: Accuracy > 25m and <= 150m, or coarse-only permission.
  - `STALE`: Fix age > 15s (or > 150m accuracy).
  - `UNAVAILABLE`: Permission denied, GPS disabled, or no fix.
- **Hard Rule:** Never label an approximate, stale, or unavailable location as "Verified".

### 4.4 Watermark Designer
- Templates for: **Travel**, **Construction**, **Real Estate**, **Inspection**, **Delivery**, plus **Minimal**.
- Customisable: Map thumbnail style, custom text, font family, company logo/branding, date/time format, coordinate format (DD, DMS, UTM), address, altitude, compass, weather (when online & permitted), opacity, alignment, and corner/bar positioning.

### 4.5 Image Processing & EXIF
- High-resolution capture with original image preservation option (non-destructive workflow).
- Accurate EXIF GPS tags (`GPSLatitude`, `GPSLongitude`, `GPSAltitude`, `GPSImgDirection`, `DateTimeOriginal`).
- Reliable atomic file writes to app/gallery storage; share and export without forced quality degradation.

### 4.6 Local Gallery & Export
- Local-first SQLite index + file storage.
- Filter by date range, location/city, and project collection.
- Full-screen image preview with metadata inspector, interactive map view, batch export/share, and soft-delete/restore where supported.

### 4.7 Future Modules (Architecturally Prepared, Non-Blocking)
- Video GPS recording, PDF inspection reports, team workspaces, optional encrypted cloud backup, and enterprise admin controls.

---

## 5. Non-Functional Requirements

- **Privacy:** Local-only storage by default. Zero silent uploads of photos or coordinates.
- **Security:** Android Keystore / iOS Keychain for secrets, strict input validation, no PII/coordinate logging, signed releases with SHA-256 verification.
- **Performance:** Cold start < 2.0s, shutter-to-preview < 500ms, 60fps viewfinder UI.
- **Accessibility:** WCAG AA contrast, screen reader labels on all camera/editor controls, dynamic type support.
- **Pricing Model:** Free (full core camera, GPS, local gallery, core templates), Pro, Business, Enterprise. Essential camera features are never paywalled.
