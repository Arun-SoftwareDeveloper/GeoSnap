# GeoSnap — Improvement Roadmap (Post-Audit Remediation)

**Last Updated:** 2026-12-12  

---

## Remediation Phases

1. **Phase 3 — Critical GPS, Camera & Security Fixes (Immediate):**
   - Upgrade `packages/shared/src/location.ts` with WGS84 bounds validation, future-timestamp rejection, Haversine geodesic distance, jump detection, configurable accuracy presentation bands (`HIGH_ACCURACY`, `GOOD_ACCURACY`, `LIMITED_ACCURACY`, `LOW_ACCURACY`, etc.), and `isMockProvider` recording.
   - Update `GeoSnapLocationModule.kt` to prevent duplicate callbacks and record `isMock` / `isFromMockProvider`.
   - Implement `LocationService.ts`, `ReverseGeocodingService.ts`, and wire capture-time EXIF + distinct timestamps into `CameraScreen.tsx`.
   - Add `stripLocationOnExport` privacy control.
2. **Phase 5 — Design System Brand Palette Alignment:**
   - Align `tokens.ts` and `tailwind.config.ts` with Midnight Navy (`#101B2D`), Deep Blue (`#183B56`), Electric Teal (`#19D3C5`), Cyan (`#45C6F2`), and White (`#FFFFFF`).
3. **Phase 6 — Website Pricing & Subscription Entitlement Contract:**
   - Add `/pricing` page to `apps/web` (Free, Pro, Business) and `SubscriptionEntitlementService` contract (backend-verified, never trusting client-only flags).
4. **Phase 8 — Expanded Automated Test Suite:**
   - Add unit tests for boundary coordinates (Equator, Prime Meridian, Date Line, Poles), Haversine distance, impossible-jump detection, mock-location flagging, reverse-geocoding offline fallback, EXIF stripping, and entitlement rules.
