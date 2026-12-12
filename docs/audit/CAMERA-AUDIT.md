# GeoSnap — Camera Engineering Audit

**Last Audited:** 2026-12-12  

---

## Findings

1. **In-App Camera Foundation (`apps/mobile/src/features/camera/CameraScreen.tsx`):**
   - Uses `react-native-vision-camera` (`CameraX` on Android, `AVFoundation` on iOS) with front/rear switching, flash, zoom, exposure, and `AppState` foreground/background interruption recovery.
2. **Critical Gap — EXIF & Non-Destructive Original Pipeline:**
   - `handleCapture()` currently sets `watermarkedUri: photo.path` and `originalUri: photo.path` without calling `GeoSnapExif.writeGpsMetadata()` or storing distinct capture/fix/processed/saved timestamps.
3. **Aspect Ratio & Resolution Controls:**
   - Resolution preset selector (Max / High / Balanced) is not yet exposed in the Camera UI.
4. **Hardware Verification Status:**
   - **NOT VERIFIED** on physical camera hardware or Android emulator.
