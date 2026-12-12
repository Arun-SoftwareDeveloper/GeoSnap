# GeoSnap — Permission Architecture Audit

**Last Audited:** 2026-12-12  

---

## Findings

1. **Centralized Services Implemented & Unit Tested:**
   - `CameraPermissionService`, `LocationPermissionService`, `PermissionManager`, `SettingsNavigationService`, and `OnboardingStateManager` cleanly isolate OS permission checks from UI screens.
   - Verified via automated tests: zero prompts during onboarding/tour; retry on first denial; Settings recovery only on `permanently_denied`; approximate vs precise location granularity; `AppState` re-check on return from Settings.
2. **Remaining Gap:**
   - `CameraScreen.tsx` should also explicitly support **"Capture Without Location"** when location is denied, recording `locationStatus: 'UNAVAILABLE'` without fabricating coordinates.
   - iOS `CLLocationManager` authorization delegate (`authorizedWhenInUse`, `accuracyAuthorization == .reducedAccuracy`) is not yet implemented in Swift.
