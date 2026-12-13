# Olympic API foundation

This NestJS workspace exposes a public exercise catalog and a Prisma/PostgreSQL phone-and-password account flow. In local development only, a six-digit verification code is printed in the API terminal; it expires in 10 minutes and is single-use. There is no SMS provider, recovery or production verification delivery. Do not deploy terminal verification as a public signup system.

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

`dev:api` compiles the API before starting it; restart the command after source changes. Nest's dependency injection and class-based DTO validation require TypeScript decorator metadata in the running code.

`DATABASE_URL` is required when the API starts. Prisma datasource and generator live in `prisma/schema.prisma` and the models live in `prisma/models/`. `prisma.config.ts` points Prisma CLI at the entire `prisma/` directory; run `npm run generate -w @gym-app/api` after model changes. There is no migration or automatic schema provisioning. For a disposable **local development** database, run `npm exec -w @gym-app/api -- prisma db push` from the repository root before starting the API. Review schema changes separately before applying them to any database with existing data. PostgreSQL data stays in the Compose volume. Set environment variables in the process environment when deploying; do not commit `.env`.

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
| `POST /api/v1/auth/verification/request` | Authenticated account requests a dev-only terminal code |
| `POST /api/v1/auth/verification/confirm` | Authenticated account submits `{ "code": "123456" }` |
| `GET /api/v1/users/me/profile` | Verified account reads its fitness profile |
| `PUT /api/v1/users/me/profile` | Verified account saves `{ "name", "age", "heightCm", "experience", "goal" }` |

Signup and login return `user`, `accessToken`, `refreshToken`, and `expiresIn` within the normal API envelope. Tokens are random values stored as SHA-256 digests on the server; access lasts 30 minutes and refresh lasts 30 days. Account requests have per-process IP rate limits. The terminal code is bound to the signed-in user and held only in this API process; restarting the process loses outstanding codes. Only set `PHONE_VERIFICATION_DRIVER=terminal` with `NODE_ENV=development`. On the mobile screen, sign up, find `code=...` in the API terminal, enter it, then fill in name, age, height in centimeters, experience (`beginner`, `intermediate`, `advanced`) and goal (`muscle_gain`, `fat_loss`, `strength`, `general_fitness`). Configure HTTPS and shared rate limiting before exposing the API beyond a single trusted development instance. Password reset and phone-number recovery require a future SMS verification flow. The mobile account screen needs `EXPO_PUBLIC_API_BASE_URL` set to the API origin; its tokens use OS secure storage. Local SQLite profiles/favorites remain device-local and are not linked automatically.

Auth and profile request bodies use Nest DTOs and a global ValidationPipe. Unknown fields, malformed values and numeric strings in place of profile numbers return a 400 `VALIDATION_ERROR`; its `details` contains field names only, never submitted values. The phone number is normalized at the service boundary after DTO validation, including Persian and Arabic digits.

The mobile app currently still seeds its local SQLite catalog. Moving that data to API delivery and removing bundled media are separate staged releases. The API's `CATALOG_RELEASE` and `EXERCISE_MEDIA_BASE_URL` must refer to the same published media release. Verify public raw-file access on a real device before using the GitHub host in a Myket build.
