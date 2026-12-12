# GeoSnap — Database Design

**Last Updated:** 2026-12-12  

---

## 1. Mobile Local Database (SQLite)

Used for fast offline gallery indexing, filtering, and project collections.

### `projects`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | TEXT | PRIMARY KEY | UUID v4 |
| `name` | TEXT | NOT NULL | Collection / job site name |
| `description` | TEXT | | Optional notes |
| `default_template_id` | TEXT | | Associated watermark template |
| `created_at` | INTEGER | NOT NULL | Unix epoch ms |
| `updated_at` | INTEGER | NOT NULL | Unix epoch ms |

### `photos`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | TEXT | PRIMARY KEY | UUID v4 |
| `project_id` | TEXT | REFERENCES `projects(id)` | Nullable |
| `watermarked_uri` | TEXT | NOT NULL | Local file URI |
| `original_uri` | TEXT | | Preserved unwatermarked original |
| `width` | INTEGER | NOT NULL | Pixels |
| `height` | INTEGER | NOT NULL | Pixels |
| `latitude` | REAL | | Nullable if unavailable |
| `longitude` | REAL | | Nullable if unavailable |
| `altitude` | REAL | | Meters |
| `accuracy_meters` | REAL | | Horizontal accuracy |
| `compass_bearing` | REAL | | 0–360 degrees |
| `location_status` | TEXT | NOT NULL | `FRESH`, `APPROXIMATE`, `STALE`, `UNAVAILABLE` |
| `address_formatted` | TEXT | | Reverse-geocoded display string |
| `city` | TEXT | | Indexed for filtering |
| `country` | TEXT | | |
| `timezone` | TEXT | NOT NULL | IANA timezone |
| `captured_at` | INTEGER | NOT NULL | Unix epoch ms |
| `template_id` | TEXT | NOT NULL | Watermark template used |
| `deleted_at` | INTEGER | | Soft-delete timestamp (nullable) |

### `watermark_presets`
| Column | Type | Constraints | Notes |
| :--- | :--- | :--- | :--- |
| `id` | TEXT | PRIMARY KEY | Built-in or user custom UUID |
| `name` | TEXT | NOT NULL | e.g., `Construction`, `Travel` |
| `config_json` | TEXT | NOT NULL | Serialised template styling & fields |
| `is_builtin` | INTEGER | NOT NULL DEFAULT 0 | 1 for system templates |
| `updated_at` | INTEGER | NOT NULL | Unix epoch ms |

---

## 2. Backend Database (MongoDB + Mongoose)

### `releases` Collection
Stores official signed release records for Android and iOS.
- `product`: `"GeoSnap"`
- `platform`: `"android" | "ios"`
- `channel`: `"stable" | "beta"`
- `version`: Semver string (e.g. `"1.0.0"`)
- `versionCode`: Integer (unique per platform)
- `minimumOS`: String (e.g. `"Android 10"`)
- `releaseDate`: ISO date string
- `downloadUrl`: Verified HTTPS URL
- `sha256`: 64-char hex checksum
- `fileSizeBytes`: Number
- `releaseNotes`: `string[]`
- `isApproved`: Boolean (only approved releases are served as latest stable)
- `createdAt`, `updatedAt`

### `contact_submissions` Collection
- `name`, `email`, `category` (`support | enterprise | bug | feedback`), `message`, `createdAt` (with TTL/retention policy).
