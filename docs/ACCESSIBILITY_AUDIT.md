# GeoSnap — Accessibility Audit

- **Touch Targets:** `GeoButton` enforces `minHeight: 48` (`48dp` target), radio rows in `LanguageSelectionScreen` enforce `minHeight: 56`.
- **Screen Readers:** `accessibilityRole`, `accessibilityLabel`, and `accessibilityState` added across buttons, radio selections, shutter button, and `GpsStatusPill`.
- **RTL & Multilingual:** Urdu (`ur`) sets `isRTL: true`, flipping flex directions (`row-reverse`) and text alignment (`right`) across onboarding, dashboard, gallery, and settings.
- **Physical Device Screen-Reader Verification:** **NOT VERIFIED** (TalkBack / VoiceOver testing requires Android/iOS devices).
