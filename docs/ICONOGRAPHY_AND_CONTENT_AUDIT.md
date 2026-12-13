# GeoSnap — Iconography & Content Quality Audit

**Audit Date:** 2026-12-12  

---

## 1. Icon Audit & Resolution

| Area | Issue Found | Resolution | Status |
| :--- | :--- | :--- | :--- |
| Bottom Navigation (`Home`, `Camera`, `Templates`, `Gallery`, `Settings`) | Missing `tabBarIcon` renderers in `RootNavigator.tsx` | Created `TabIcon.tsx` (`react-native-svg` 2px stroke vector icons) | **PASS** |
| Camera GPS Refresh Button | Used Unicode glyph `'↻ GPS'` in `CameraScreen.tsx` | Replaced with centralized `AppIcon` (`name="refresh"`) | **PASS** |
| Capture Preview Actions (`SAVE`, `CANCEL`, `SHARE`) | Text-only buttons without visual action icons | Added `AppIcon` (`save`, `close`, `share`, `check`) | **PASS** |
| App Launcher & Splash Icon | Generic badge on `SplashScreen` | Wired exact `geosnap-app-icon.svg` vector paths to `SplashScreen.tsx` & Android Adaptive Icons | **PASS** |

---

## 2. Content & Indian UX Validation

- **Language:** Natural Indian English (`en-IN`) baseline in `packages/shared/src/i18n/en-IN.ts` + 12 Indian regional languages (`hi`, `ta`, `te`, `kn`, `ml`, `bn`, `mr`, `gu`, `pa`, `or`, `ur` RTL, `as`).
- **Address & Units:** Supports Indian PIN codes, District/State/Locality hierarchy, metric units (`m`, `km`), and 12h/24h localized timestamps.
- **No Hardcoded Locations:** Zero hardcoded cities or fabricated coordinates in mobile app logic.
