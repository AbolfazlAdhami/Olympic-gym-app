# Olympic API foundation

This NestJS workspace exposes a public exercise catalog and an initial Prisma/PostgreSQL phone-and-password account flow. Phone ownership verification, SMS delivery, recovery and subscriptions are not implemented. New accounts are explicitly unverified; they cannot qualify for the planned free program until verification exists. Do not deploy the account flow as a finished public signup system.

## Local development

Use the Node version in `.nvmrc`. From the repository root:

```sh
nvm use
npm install
DATABASE_URL=postgres://gym:gym@localhost:5432/gym npm run generate -w @gym-app/api
docker compose up -d postgres
cp apps/api/.env.example apps/api/.env
set -a; . apps/api/.env; set +a
npm run dev:api
```

`DATABASE_URL` is now required when the API starts. The models live in `prisma/schema.prisma`; run `prisma generate` after schema changes. There is currently no database migration or automatic schema provisioning, so account endpoints require matching database tables prepared separately before they can work. PostgreSQL data stays in the Compose volume. Set environment variables in the process environment when deploying; do not commit `.env`.

| Route | Purpose |
| --- | --- |
| `GET /api/v1/health` | Process readiness |
| `GET /api/v1/catalog/release` | Release ID, schema version, record count, SHA-256 and public media base URL |
| `GET /api/v1/catalog/exercises?offset=0&limit=30` | Paginated free catalog; optional `search`, `category`, `equipment` filters |
| `GET /api/v1/catalog/exercises/:id` | Free exercise detail with stable relative media paths |
| `POST /api/v1/auth/signup` | Create unverified account with `{ "phone", "password" }` (12–128 characters) |
| `POST /api/v1/auth/login` | Sign in with phone and password |
| `POST /api/v1/auth/refresh` | Rotate refresh token with `{ "refreshToken" }` |
| `POST /api/v1/auth/logout` | Revoke session with `{ "refreshToken" }` |
| `GET /api/v1/users/me` | Current account with `Authorization: Bearer <accessToken>` |

Signup and login return `user`, `accessToken`, `refreshToken`, and `expiresIn` within the normal API envelope. Tokens are random values stored as SHA-256 digests on the server; access lasts 30 minutes and refresh lasts 30 days. Account requests have per-process IP rate limits. Configure HTTPS and shared rate limiting before exposing the API beyond a single trusted development instance. Password reset and phone-number recovery require the future SMS verification flow. The mobile account screen needs `EXPO_PUBLIC_API_BASE_URL` set to the API origin; its tokens use OS secure storage. Local SQLite profiles/favorites remain device-local and are not linked automatically.

The mobile app currently still seeds its local SQLite catalog. Moving that data to API delivery and removing bundled media are separate staged releases. The API's `CATALOG_RELEASE` and `EXERCISE_MEDIA_BASE_URL` must refer to the same published media release. Verify public raw-file access on a real device before using the GitHub host in a Myket build.
