# GeoSnap — Security & Privacy Audit Summary

**Last Updated:** 2026-12-12  

---

## Verified Controls

1. **Local-Only Default:** Photos, projects, and GPS coordinates remain on-device; zero silent uploads.
2. **Permission Minimization:** Camera and foreground Location are requested contextually only when invoked; no `ACCESS_BACKGROUND_LOCATION` in `AndroidManifest.xml`.
3. **Export Privacy:** `stripLocationOnExport` + `prepareExportMetadata()` allow users to strip GPS coordinates and addresses before sharing.
4. **Transport & API Security:** `usesCleartextTraffic="false"`, `helmet`, strict `cors`, `express-rate-limit`, Zod schemas, and coordinate/email-redacting logger.
5. **Entitlement Security:** `SubscriptionEntitlementService` rejects unverified client-side Pro claims.
