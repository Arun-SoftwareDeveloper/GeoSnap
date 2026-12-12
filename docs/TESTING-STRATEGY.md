# GeoSnap — Testing Strategy

**Last Updated:** 2026-12-12  

---

## 1. Testing Pyramid

1. **Unit Tests (Jest / Vitest):**
   - Coordinate formatters (Decimal Degrees, DMS, UTM).
   - `LocationIntegrityEvaluator` state transitions (`FRESH`, `APPROXIMATE`, `STALE`, `UNAVAILABLE`).
   - Permission state machine.
   - Date/timezone formatting & deterministic file naming.
   - Release manifest Zod schema & SHA-256 format validation.
2. **Integration Tests:**
   - Express API routes (`/health`, `/releases/latest`, `/contact` validation & rate limiting).
   - SQLite gallery repository CRUD, filtering, and soft-delete/restore.
   - Native EXIF writer & watermark compositor output verification.
3. **End-to-End Tests (Detox / Maestro / Playwright):**
   - **Web (Playwright):** All 12 routes render, responsive viewports, `/download` manifest rendering & checksum display, `/contact` form validation.
   - **Mobile (Maestro):** First launch onboarding, permission denied fallback, permission granted capture, save, reopen in gallery, share sheet trigger.
4. **Device & Edge-Case Matrix:**
   - Android phones & tablets (different manufacturers, portrait/landscape).
   - Offline capture (airplane mode), low storage warning, weak GPS / indoor fallback, interrupted capture (incoming call).
