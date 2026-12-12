# GeoSnap — Responsive Design Audit

- **Breakpoint Engine (`apps/mobile/src/theme/responsive.ts`):** `isTablet = shortestSide >= 600 || width >= 768`, `isLandscape = width > height`.
- **Tablet-Specific Layouts:**
  - `DashboardScreen`: Two-column card grid on tablets vs single-column stack on phones.
  - `CameraScreen`: Side-rail controls deck (`120dp` width) in landscape tablet mode vs bottom deck on phones.
  - `GalleryScreen`: Split-screen photo list + live metadata inspector on tablets.
- **Website (`apps/web`):** Responsive mobile-first Tailwind grid across phone, tablet, and desktop viewports.
- **Physical Tablet Verification:** **NOT VERIFIED** (requires physical Android tablet / iPad).
