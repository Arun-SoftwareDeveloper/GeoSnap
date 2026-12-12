# GeoSnap — Security & Privacy Audit

**Last Audited:** 2026-12-12  

---

## Findings

| ID | Severity | File / Area | Finding & Root Cause | Recommended Correction |
| :--- | :--- | :--- | :--- | :--- |
| SEC-01 | High | `apps/mobile` Export/Share | No user setting or export filter to strip EXIF GPS metadata before sharing externally | Add `stripLocationOnExport` preference and export sanitizer |
| SEC-02 | Medium | `apps/mobile/src/services/StorageService.ts` | Currently uses `InMemoryStorage` default; needs production persistent adapter | Bind `AsyncStorage` / Keychain-backed storage in native entry |
| SEC-03 | Medium | `apps/api/src/routes/contact.ts` | Contact endpoint stores raw email/message if MongoDB is connected; needs retention TTL index | Add MongoDB TTL index on `contact_submissions` (e.g., 90 days) |
| SEC-04 | Low | `apps/web/next.config.ts` | Security headers present (`X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`); add `Content-Security-Policy` | Add baseline CSP header in `next.config.ts` |
| SEC-05 | Verified | `apps/api/src/utils/logger.ts` | Redacts `password`, `token`, `email`, `latitude`, `longitude`, `coordinates`, `address` | Keep and expand with `accuracy`, `altitude` if needed |
| SEC-06 | Verified | `apps/mobile/android/app/src/main/AndroidManifest.xml` | `usesCleartextTraffic="false"`, `allowBackup="false"`, no `ACCESS_BACKGROUND_LOCATION` | Maintain in all release builds |
