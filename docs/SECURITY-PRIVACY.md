# GeoSnap — Security & Privacy Architecture

**Last Updated:** 2026-12-12  

---

## 1. Core Security & Privacy Principles

1. **Local-Only by Default:** All captured photos, originals, and GPS coordinates remain strictly on the user's device unless the user explicitly exports/shares them or opts into future cloud backup.
2. **Zero Silent Uploads:** GeoSnap never transmits GPS coordinates, EXIF metadata, or photographs in the background.
3. **No PII or Coordinate Logging:** Structured logs on mobile and backend must redact coordinates, tokens, email addresses, and file paths.
4. **Honest Location Reporting:** Approximate, stale, or unavailable locations are never presented as verified.

---

## 2. Mobile Security Controls

- **Secret Storage:** Sensitive tokens or local encryption keys use **Android Keystore** and **iOS Keychain** via `react-native-keychain`. No hardcoded API keys or signing secrets in source code.
- **Secure Transport:** HTTPS/TLS 1.2+ enforced (`usesCleartextTraffic="false"` on Android; ATS enabled on iOS).
- **Deep Link & Intent Validation:** All incoming URLs/intents are parsed against an allowlist of routes and validated with Zod before navigation.
- **Safe File & Temp Handling:** Photos are written to app-private directories first using atomic temp-file-then-rename, then exported to MediaStore/Photos only upon completion. Path traversal checks on all file operations.
- **Permissions:** Progressive, just-in-time permission requests. App remains functional if location or storage is denied.
- **Accessibility-Safe Integrity:** No aggressive root/jailbreak blocking that breaks accessibility tools or legitimate custom ROMs.

---

## 3. Backend & API Security Controls

- **Transport & Headers:** HTTPS-only in production, `helmet` security headers (HSTS, X-Content-Type-Options, CSP).
- **CORS:** Strict origin allowlist (`GEOSNAP_WEB_ORIGIN`).
- **Rate Limiting:** Tiered rate limits on public endpoints (e.g., `/contact`, `/releases`).
- **Input Validation & Sanitisation:** All payloads validated via Zod; strict JSON body size limits (`100kb` default).
- **Authentication (Future Cloud Modules):** Short-lived JWT access tokens (15m) + rotating refresh tokens with revocation list; `argon2id` password hashing; RBAC middleware.
- **Audit Events:** Security-relevant events (release publish, auth failures, account deletion) recorded without sensitive payloads.

---

## 4. Privacy & Compliance

- **Published Policies:** Dedicated Privacy Policy, Terms of Service, Data Retention Policy, and Permission Revocation Guide on both the website and inside the mobile app.
- **Data Minimisation:** No third-party ad SDKs or behavioural trackers.
- **User Rights:** Clear local data wipe / export controls; full account & cloud data deletion when cloud accounts are introduced.
