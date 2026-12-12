# GeoSnap — Implementation Roadmap

**Last Updated:** 2026-12-12  

---

## Phase Overview

| Phase | Scope | Key Deliverables | Status |
| :--- | :--- | :--- | :--- |
| **Phase 0** | Research & Documentation | Market research, competitor analysis, PRD, architecture, security, release & test plans | In Progress |
| **Phase 1** | Branding, UI/UX & Design System | Color/type tokens, dark/light themes, icon/logo direction, reusable UI primitives | Pending |
| **Phase 2** | Product Website | Next.js 12-page site, responsive UI, SEO, release manifest API consumer, download flow | Pending |
| **Phase 3** | React Native Foundation | RN + TS project, navigation, Zustand stores, SQLite schema, onboarding & settings | Pending |
| **Phase 4** | Native Camera & GPS Integration | VisionCamera/CameraX, FusedLocationProvider/CoreLocation, accuracy state machine | Pending |
| **Phase 5** | Watermark & Image Processing | 6 templates, custom designer, native/Skia/Canvas rendering, EXIF GPS injection | Pending |
| **Phase 6** | Gallery & Export | Local gallery, date/location/project filters, map view, batch export & share | Pending |
| **Phase 7** | Security & QA | Unit/integration/E2E suites, keystore/keychain hardening, privacy audit, tablet QA | Pending |
| **Phase 8** | Android Release & Website Integration | Signed APK/AAB, SHA-256 manifest, GitHub Actions CI, live website download workflow | Pending |
| **Phase 9** | iOS Implementation & Distribution | AVFoundation/CoreLocation/Keychain verification, TestFlight & App Store metadata | Pending |
| **Phase 10** | Business Features & Growth | Optional encrypted cloud backup, PDF reports, team workspaces, enterprise admin | Planned |

---

## External Dependencies & Blockers to Track

- **Android Signing Keystore:** Must be generated locally/securely and stored in CI secrets outside Git.
- **Google Play Developer Account:** Required for AAB submission and Play Console testing tracks.
- **macOS Build Environment & Apple Developer Account:** Required for iOS native compilation, CocoaPods, TestFlight, and App Store distribution.
- **Physical Devices:** Required for final camera hardware, flash, zoom, compass, and GPS accuracy validation across manufacturers.
