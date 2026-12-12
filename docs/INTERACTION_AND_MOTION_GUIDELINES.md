# GeoSnap — Interaction & Motion Guidelines

- **Duration Scale (`GEOSNAP_MOTION`):** `instant: 80ms`, `fast: 150ms`, `normal: 240ms`, `slow: 360ms`.
- **Purposeful Motion:** Animations communicate state changes (shutter feedback, modal fade, template preview transition) without delaying photo capture.
- **Reduced Motion:** Respect system `Reduce Motion` / `prefers-reduced-motion` preferences across mobile and web.
- **Touch Targets:** Minimum `48x48dp` for primary interactive buttons (`GeoButton`).
