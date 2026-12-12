# GeoSnap — Design System

**Last Updated:** 2026-12-12  

---

## 1. Brand Identity

- **Name:** GeoSnap
- **Tagline:** *Capture the moment. Prove the place.*
- **Logo Direction:** A precision camera aperture/viewfinder frame intersecting a clean geolocation pin—geometric, balanced, and legible at 24px app-icon and watermark badge sizes.

---

## 2. Color Palette (Dark-First Photography + Light Mode)

### Dark Theme (Default for Camera & Field Use)
- `bg.canvas`: `#0B0F14` (Deep Slate Obsidian)
- `bg.surface`: `#131A22`
- `bg.elevated`: `#1B2430`
- `text.primary`: `#F8FAFC`
- `text.secondary`: `#94A3B8`
- `border.subtle`: `#263241`

### Light Theme (Website & Daylight Settings)
- `bg.canvas`: `#F8FAFC`
- `bg.surface`: `#FFFFFF`
- `bg.elevated`: `#F1F5F9`
- `text.primary`: `#0F172A`
- `text.secondary`: `#475569`
- `border.subtle`: `#E2E8F0`

### Brand & Semantic Accents
- `brand.primary`: `#0EA5E9` (Precision Sky Blue)
- `brand.primaryHover`: `#0284C7`
- `status.fresh`: `#10B981` (Emerald — Fresh GPS <= 25m)
- `status.approximate`: `#F59E0B` (Amber — Approximate GPS)
- `status.stale`: `#F97316` (Orange — Stale fix)
- `status.unavailable`: `#EF4444` (Red — Unavailable / Denied)

---

## 3. Typography

- **Primary Sans:** `Inter` (Web) / System Sans (`Roboto` on Android, `SF Pro` on iOS)
- **Monospace Telemetry:** `JetBrains Mono` / tabular numerals (`font-variant-numeric: tabular-nums`) for coordinates, timestamps, altitude, and SHA-256 checksums so numbers never jitter when updating live.

---

## 4. Spacing & Radius Scale

- Spacing: `4, 8, 12, 16, 24, 32, 48, 64` px
- Radius: `sm: 6px`, `md: 12px`, `lg: 16px`, `xl: 24px`, `full: 9999px`
- Minimum Touch Target: `48x48dp` on mobile/tablet.
