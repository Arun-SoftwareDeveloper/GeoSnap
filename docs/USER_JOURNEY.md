# GeoSnap — End-to-End User Journey

1. **First Launch:** `SplashScreen` (hydrates preferences) → `LanguageSelectionScreen` (13 Indian languages, searchable, RTL for Urdu) → `AppearanceSelectionScreen` (Light / Dark / System Default) → `WelcomeScreen` → `GuidedTourScreen` (7 slides, skippable, zero permission prompts) → `DashboardScreen`.
2. **Primary Capture Flow:** User taps **Camera** on `DashboardScreen` → `CameraPermissionService` shows rationale if undetermined → Live viewfinder opens → User optionally taps GPS pill to enable foreground location → Shutter captures full-res photo with separate capture/fix/save timestamps and EXIF GPS injection.
3. **Review & Settings:** User inspects captures in `GalleryScreen`, customizes templates in `WatermarkDesignerScreen`, or updates Language, Theme, and Privacy controls in `SettingsScreen`.
