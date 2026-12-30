---
name: rtl-mobile
description: Build or adjust Persian-first React Native mobile screens, navigation, forms, and catalog flows with correct RTL and accessibility.
---

# Persian RTL mobile

Use this skill for Expo/React Native UI, navigation, and interaction changes in `apps/mobile`.

## Project constraints

- Read `apps/mobile/AGENTS.md` before using Expo or React Native APIs. Check the installed Expo major version and matching docs; do not rely on remembered APIs.
- Keep screens Persian-first and RTL-correct. Localize labels while keeping IDs and enum values language-neutral. Do not mirror exercise media, anatomy, or numeric content simply because the surrounding UI is RTL.
- Use Expo Router and existing UI primitives from `@/components/ui`; keep non-route logic outside `src/app/`. Use theme tokens and preserve accessible labels, focus, validation, and loading states.
- Keep server authorization authoritative. Catalog data is fetched from the API; local saved exercise details are cache data and must show clear offline/retry states.
- Preserve account gates and free/premium behavior documented in `docs/ARCHITECTURE.md`.

## Workflow

1. Read the applicable section in `docs/DEVELOPMENT.md`, `docs/ARCHITECTURE.md`, and `apps/mobile/AGENTS.md`. Inspect the route, shared component, and nearby tests before changing them.
2. Check narrow widths, larger text, keyboard visibility, light/dark theme, and Android navigation direction for the affected flow. Keep the UI aligned with the existing theme and primitives.
3. For API-backed screens, preserve typed contracts and handle loading, empty, offline, and API error states. Never rely on client-only checks for protected actions.
4. Add or update focused tests for behavior changes. For device-only claims, report the exact platform and flow verified; do not claim a simulator/device check without running it.

## References

- `apps/mobile/AGENTS.md`
- `docs/DEVELOPMENT.md`
- `docs/ARCHITECTURE.md`
- `docs/SECURITY.md`
