# GeoSnap — Website Deployment Guide

**Last Updated:** 2026-12-12  

---

## 1. Application Overview

- **Location:** `apps/web`
- **Stack:** Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion
- **Pages (12):** Home (`/`), Features (`/features`), How It Works (`/how-it-works`), Templates (`/templates`), Use Cases (`/use-cases`), Screenshots (`/screenshots`), Download (`/download`), FAQ (`/faq`), Privacy Policy (`/privacy`), Terms (`/terms`), Contact (`/contact`), Release Notes (`/releases`).

---

## 2. Environment Variables

| Variable | Required | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical HTTPS origin (e.g., `https://geosnap.app`) |
| `NEXT_PUBLIC_API_URL` | No | Express API base URL; falls back to local `releases/` manifest if unset |

---

## 3. Build & Deployment

```bash
npm run build --workspace=@geosnap/web
npm run start --workspace=@geosnap/web
```

- Deployable to Vercel, Cloudflare Pages/Workers, or containerised Node.js behind an HTTPS reverse proxy.
- Security headers (`Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`) configured in `next.config.ts`.
