# GeoSnap — Disaster Recovery & Rollback Procedures

**Last Updated:** 2026-12-12  

---

## 1. Android Release Rollback
- All prior release manifests are retained in `releases/android.json` and MongoDB `releases` collection.
- To roll back a faulty `stable` release, mark the faulty `versionCode` as `isApproved: false` in MongoDB (or remove from `releases/android.json`) so `/api/v1/releases/latest` and `/download` immediately serve the previous known-good `versionCode`.
- Never alter the release signing key during a rollback.

## 2. Backend & Database Recovery
- MongoDB automated snapshots enabled in production.
- Express API gracefully falls back to local `releases/*.json` manifests if MongoDB is temporarily unreachable.
