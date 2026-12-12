# GeoSnap — UI/UX Guidelines

**Last Updated:** 2026-12-12  

---

## 1. Design Philosophy

GeoSnap is a **precision photography tool**. The UI must step back so the viewfinder, subject, and location telemetry remain effortless to read in bright outdoor sunlight and dim indoor job sites alike.

- **Clarity Over Clutter:** Zero ads, zero floating promo banners, zero unnecessary chrome on the camera screen.
- **Honest Telemetry:** Location status (`Fresh`, `Approximate`, `Stale`, `Unavailable`) is always visible via a calm, colour-coded + text pill—never hidden.
- **One-Handed & Glove-Friendly:** Primary shutter, zoom, and flash controls sit comfortably within thumb reach on phones.
- **True Tablet Layouts:** On tablets (width >= 768dp), use a split-pane gallery (grid + detail inspector), side-rail camera controls in landscape, and a two-column Watermark Designer.

---

## 2. Core Screen Flows

1. **Onboarding (3 steps):** Value prop -> Camera & Location privacy explanation -> Progressive permission prompt (with "Skip for now").
2. **Camera (Home):** Full-bleed viewfinder, top telemetry bar (GPS status, accuracy in meters, compass), live watermark preview, bottom control deck (gallery thumb, shutter, flip camera, template switcher).
3. **Watermark Designer:** Live photo canvas + bottom/side tabbed controls (Template, Fields, Style, Branding, Layout).
4. **Gallery & Map View:** Filter chips (Date, Location, Project), grid/map toggle, batch selection bar, and non-destructive photo detail inspector.
5. **Settings & Privacy:** Storage preferences (preserve original), coordinate format (DD/DMS/UTM), permission status & OS settings shortcut, Privacy Policy, and version/checksum info.

---

## 3. Motion & Haptics

- **Shutter:** Subtle 80ms scale-down + crisp light haptic feedback.
- **GPS Lock:** Gentle pulse on the status dot while acquiring; settles to solid once `FRESH`.
- **Accessibility:** Respect system `Reduce Motion` / `prefers-reduced-motion` across mobile and web.
