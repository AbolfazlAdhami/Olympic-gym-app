---
name: nestjs-api
description: Implement or change API features in this repository's NestJS modular monolith, including DTO validation, auth, persistence, and contracts.
---

# NestJS API

Use this skill for API modules, controllers, providers, guards, DTOs, persistence, and API contract changes.

## Project constraints

- The API is NestJS with the default Express adapter. Follow existing module/controller/provider patterns; do not add standalone Express routing.
- Controllers stay thin. Validate external input at the boundary, enforce authorization on the server for every user-specific operation, and keep domain rules out of UI and provider adapters.
- Prisma/PostgreSQL own account and user records. Preserve stable exercise IDs and published catalog semantics. Do not silently change database or API contracts.
- AI output is untrusted. Validate schema and domain rules; never trust model-supplied identity, permissions, exercise IDs, or totals.
- Do not log health data, credentials, tokens, or full request bodies.

## Workflow

1. Read the relevant sections of `docs/ARCHITECTURE.md`, `docs/API_CONVENTIONS.md`, `docs/SECURITY.md`, and the current roadmap item. Inspect the target module and adjacent tests first.
2. Follow existing dependency injection and DTO patterns. Keep response envelopes and error behavior consistent with the shared API filters/interceptors.
3. Check ownership, role, verification, entitlement, and idempotency rules at the API boundary as applicable. Keep transactions atomic where quota, account, or multi-record state can race.
4. If a persistence/API contract changes, include a migration and compatibility/rollback notes; do not modify schemas or persisted formats implicitly.
5. Add focused behavior tests for changes. Run only the checks appropriate to the task and state results accurately.

## References

- `docs/ARCHITECTURE.md`
- `docs/API_CONVENTIONS.md`
- `docs/SECURITY.md`
- `apps/api/README.md`
