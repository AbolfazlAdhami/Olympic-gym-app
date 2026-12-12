# Olympic API foundation

This NestJS workspace is the start of the modular backend. It currently exposes a health route and a **public, read-only** exercise catalog using the existing canonical `data/exercises.fa.json`. Phone signup, SMS, sessions and subscriptions are not implemented yet; they follow the open product decisions in `docs/FEATURE_PLAN.md`.

## Local development

Use the Node version in `.nvmrc`. From the repository root:

```sh
nvm use
npm install
docker compose up -d postgres
cp apps/api/.env.example apps/api/.env
set -a; . apps/api/.env; set +a
npm run dev:api
```

The API reads the existing root dataset by default. `DATABASE_URL` is reserved for the upcoming account module; PostgreSQL runs separately and the current catalog endpoints do not require it. Set environment variables in the process environment when deploying; do not commit `.env`.

| Route | Purpose |
| --- | --- |
| `GET /api/v1/health` | Process readiness |
| `GET /api/v1/catalog/release` | Release ID, schema version, record count, SHA-256 and public media base URL |
| `GET /api/v1/catalog/exercises?offset=0&limit=30` | Paginated free catalog; optional `search`, `category`, `equipment` filters |
| `GET /api/v1/catalog/exercises/:id` | Free exercise detail with stable relative media paths |

The mobile app currently still seeds its local SQLite catalog. Moving that data to API delivery and removing bundled media are separate staged releases. The API's `CATALOG_RELEASE` and `EXERCISE_MEDIA_BASE_URL` must refer to the same published media release. Verify public raw-file access on a real device before using the GitHub host in a Myket build.
