# GeoSnap — iOS Release & Distribution Guide

**Last Updated:** 2026-12-12  

---

## 1. Build & Platform Configuration

- **Bundle Identifier:** `app.geosnap.ios`
- **Minimum iOS Deployment Target:** `iOS 15.0` (supports iPhone and iPad)
- **Native Integrations:**
  - `AVFoundation` (via `react-native-vision-camera`)
  - `CoreLocation` (`CLLocationManager` + `CLHeading`)
  - `ImageIO` / `CoreGraphics` for EXIF GPS metadata & watermark rendering
  - `Security` / Keychain Services (via `react-native-keychain`)

---

## 2. Required `Info.plist` Permission Descriptions

- `NSCameraUsageDescription`: "GeoSnap uses your camera to capture high-resolution photographs with optional location metadata."
- `NSLocationWhenInUseUsageDescription`: "GeoSnap uses your location to stamp accurate GPS coordinates, altitude, and address details onto your photos."
- `NSPhotoLibraryAddUsageDescription`: "GeoSnap saves your captured photographs to your photo library when you choose to export or save them."

---

## 3. Distribution Channels

- **Beta:** Apple **TestFlight** (internal & external testing groups).
- **Public:** Apple **App Store**.
- **Strict Policy:** Never distribute `.ipa` or `.apk` files via unsupported sideloading or enterprise certificates to public users. Website iOS buttons link strictly to TestFlight (beta) or the official App Store listing (once approved).

---

## 4. Environment Requirements

- Compiling and archiving iOS builds requires **macOS + Xcode** (e.g., GitHub Actions `macos-latest` runner) and an active **Apple Developer Program** account with App Store Connect API credentials.
