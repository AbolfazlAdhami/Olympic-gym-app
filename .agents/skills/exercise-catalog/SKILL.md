---
name: exercise-catalog
description: Create, validate, or evolve the gym app's exercise catalog, taxonomy, media references, enrichment workflow, or dataset releases.
---

# Exercise catalog

Use this skill when a task changes published exercise records, catalog APIs, enrichment/review, or release artifacts.

## Project invariants

- `data/exercises.fa.json` is the published catalog source. Exercise IDs are stable identities; never mint replacements or synthetic IDs in plans, fixtures that represent real catalog data, or model output.
- Preserve media references unless an explicit controlled migration updates them. Mobile SQLite is a bounded cache, not a second catalog authority.
- Keep taxonomy values language-neutral; Persian labels belong in UI/localization. Do not silently reinterpret overlapping fields (`category`, `body_part`, `muscle_group`, `target`).
- Treat AI enrichment as untrusted. Validate schema and domain rules, record provenance where supported, and require human review for safety-sensitive facts before publication.

## Workflow

1. Read `docs/EXERCISE_DATA.md`, `docs/ARCHITECTURE.md`, and the active roadmap item. Inspect the JSON schema, catalog API, seed/import path, and their tests before editing.
2. Keep the change scoped to its consumer and migration needs. For schema/taxonomy changes, identify all readers and decide compatibility before changing persisted formats.
3. Validate IDs, duplicate records, taxonomy consistency, Persian text, and every referenced image/GIF. Produce a clear diff/report for bulk edits.
4. For releases, preserve immutable versioning, schema version, checksum, record count, and rollback path. Never publish an unreviewed enrichment batch.
5. Update targeted tests and docs when behavior or contracts change. Report exactly which checks ran.

## Relevant references

- `docs/EXERCISE_DATA.md`
- `docs/MEDIA_DELIVERY.md`
- `docs/ARCHITECTURE.md`
- `apps/api/src/catalog/`
