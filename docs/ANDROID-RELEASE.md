# GeoSnap — Android Release & Distribution Guide

**Last Updated:** 2026-12-12  

---

## 1. Build Configuration

- **Application ID:** `app.geosnap.android`
- **Minimum SDK:** `29` (Android 10)
- **Target SDK:** `36` (Android 16 — compliant with Google Play's August 2026 requirement)
- **Compile SDK:** `36`
- **Artifacts:**
  - Signed Release **AAB** (`app-release.aab`) for Google Play Store
  - Signed Release **APK** (`geosnap-vX.Y.Z-release.apk`) for direct HTTPS website download
  - Debug **APK** (`app-debug.apk`) for internal development

---

## 2. Signing & Key Management

- **Never commit keystores or passwords to Git.**
- Production signing uses a dedicated upload/release keystore stored in protected CI/CD secrets:
  - `ANDROID_KEYSTORE_BASE64`
  - `ANDROID_KEYSTORE_PASSWORD`
  - `ANDROID_KEY_ALIAS`
  - `ANDROID_KEY_PASSWORD`
- **Key Continuity:** Never rotate the release signing key between normal updates; otherwise Android blocks in-place upgrades.

---

## 3. Automated Release Pipeline (GitHub Actions)

1. Run unit tests, TypeScript check, and Gradle lint/release checks.
2. Decode keystore from CI secret into ephemeral runner temp storage.
3. Build signed `assembleRelease` (APK) and `bundleRelease` (AAB).
4. Verify APK signature with `apksigner verify --verbose`.
5. Compute `sha256sum` of the signed APK.
6. Upload artifacts to HTTPS release storage and update `releases/android.json` manifest (gated by manual approval for `stable` channel).
7. Retain previous release manifests and artifacts for rollback.

---

## 4. Direct Website Download & Upgrade Verification

- Website `/download` reads the latest approved `stable` record.
- Displays: version, release date, APK file size, minimum OS (`Android 10+`), release notes, SHA-256 checksum, and step-by-step instructions for Android's "Install unknown apps" permission.
- **Pre-Launch Checks:** Clean install test, in-place upgrade test (`versionCode` N -> N+1), and checksum verification.
