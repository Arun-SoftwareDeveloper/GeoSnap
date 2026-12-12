# GeoSnap — API Documentation

**Base URL (Production):** `https://api.geosnap.app/api/v1` *(configurable via `NEXT_PUBLIC_API_URL`)*  
**Last Updated:** 2026-12-12  

---

## 1. Conventions

- All requests and responses use `application/json`.
- All payloads are validated with **Zod**.
- Errors return a consistent envelope without stack traces in production:
  ```json
  {
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Invalid platform parameter"
    }
  }
  ```

---

## 2. Endpoints

### `GET /health`
Returns service health and uptime status (no sensitive config exposed).

### `GET /releases/latest?platform=android&channel=stable`
Returns the latest **approved** release manifest for the requested platform (`android` | `ios`) and channel (`stable` | `beta`).

**Response `200 OK`:**
```json
{
  "product": "GeoSnap",
  "platform": "android",
  "channel": "stable",
  "version": "1.0.0",
  "versionCode": 1,
  "minimumOS": "Android 10",
  "releaseDate": "2026-12-12",
  "downloadUrl": "https://downloads.geosnap.app/android/geosnap-1.0.0.apk",
  "sha256": "64_CHAR_SHA256_HEX",
  "fileSizeBytes": 28450120,
  "releaseNotes": [
    "Initial public release of GeoSnap for Android."
  ]
}
```

### `GET /releases?platform=android`
Lists approved release history for release notes and rollback auditing.

### `POST /contact`
Rate-limited endpoint for website contact/support/enterprise inquiries.
- **Body:** `{ name, email, category, message }` (validated via Zod, sanitised).
- **Response `201 Created`:** `{ status: "received", referenceId: "..." }`
