# Contributing to GeoSnap

Thank you for contributing to GeoSnap!

## Branch Strategy

- `main`: Stable, verified code. Protected via pull requests and CI checks.
- `feature/*`: New features (e.g., `feature/pdf-export`).
- `fix/*`: Bug fixes (e.g., `fix/exif-hemisphere`).
- `docs/*`: Documentation updates.

## Commit Convention (Conventional Commits)

Use clear, scoped commit messages:
- `feat(camera): ...`
- `fix(location): ...`
- `feat(i18n): ...`
- `test(shared): ...`
- `docs: ...`
- `ci: ...`
- `security: ...`

## Before Opening a Pull Request

1. Run `npm run build:shared && npm run test:shared`
2. Run `npx vitest run apps/mobile/src/services/__tests__`
3. Run `npm run test:api && npm run build:api`
4. Run `npm run build:web`
5. Ensure no secrets, `.env` files, or build artifacts (`dist/`, `.next/`, `*.apk`) are staged.
