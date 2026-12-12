# Security Policy

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security or privacy vulnerabilities.

Instead, report vulnerabilities privately to the repository maintainer (`arunramasamy46@gmail.com`) with:
- A clear description of the vulnerability and affected component (`mobile`, `web`, `api`, or `shared`).
- Steps to reproduce or a minimal proof-of-concept.
- Potential impact on user location privacy, EXIF data, or release integrity.

We aim to acknowledge reports within 48 hours and provide a remediation timeline once verified.

## Security Guarantees

- **No Secrets in Git:** Signing keystores, API tokens, and `.env` files are strictly excluded from version control.
- **Local-Only Default:** GeoSnap never uploads user photographs or GPS coordinates without explicit user consent.
- **Verified Releases:** Production Android APKs/AABs are signed via protected CI secrets and published with SHA-256 checksums.
