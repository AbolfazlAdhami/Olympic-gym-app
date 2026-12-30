# Olympic API foundation

This NestJS workspace exposes a public exercise catalog and a Prisma/PostgreSQL phone-and-password account flow. In local development only, a six-digit verification code is printed in the API terminal; it expires in 10 minutes and is single-use. There is no SMS provider, recovery or production verification delivery. Do not deploy terminal verification as a public signup system.

## Local development

Use the Node version in `.nvmrc`. From the repository root:

```sh
nvm use
npm install
npm run db:up
npm run db:ready
cp apps/api/.env.example apps/api/.env
npm run generate -w @gym-app/api
npm run db:seed:check
npm run dev:api
```

`dev:api` compiles the API before starting it; restart the command after source changes. Nest's dependency injection and class-based DTO validation require TypeScript decorator metadata in the running code.

`db:up` starts PostgreSQL 17 and waits for its health check; `db:ready` checks it again and `db:down` stops Compose without deleting volumes. The port, user, password and database can be changed with `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD` and `POSTGRES_DB`; the defaults are for local development only and match `apps/api/.env.example`. The new `gym-postgres17` volume deliberately does not reuse the old PostgreSQL 16 volume. Existing PostgreSQL 16 data remains in its old volume and is **not migrated** by this change. Do not remove that volume until you have a separate, verified upgrade plan.

`DATABASE_URL` is required when the API starts. The API loads `apps/api/.env` when no `DATABASE_URL` is provided by the environment, including when started from the repository root. The Prisma 7 generator and datasource provider live in `prisma/schema.prisma`, and the models live in `prisma/models/`. `prisma.config.ts` points Prisma CLI at the entire `prisma/` directory and loads `.env` for CLI database commands. The generated client lives in `src/generated/prisma/` and is ignored by Git; run `npm run generate -w @gym-app/api` after installing dependencies or changing models, before typecheck, tests, or deployment. The API and seed use Prisma's PostgreSQL driver adapter. No migration or database provisioning runs automatically. For a **disposable local database**, review the model first, then explicitly run `npm exec -w @gym-app/api -- prisma db push` to create the tables. Do not run `db push` against an existing database without reviewing its proposed changes. Set environment variables in the process environment when deploying; do not commit `.env`.

In local development, OpenAPI documentation is available at `http://localhost:3001/api/docs` and its JSON at `/api/docs-json`. Both are disabled when `NODE_ENV=production`. From `apps/api`, `npx prisma studio` loads the local `.env` created above.

## Exercise seed

`data/exercises.fa.json` remains the published catalog source. `data/exercises.fa.schema.json` checks its fields and classification values; `prisma/models/exercise.prisma` defines the future PostgreSQL copy with stable four-character IDs and relative media paths. `npm run db:seed:check` validates the source and prints its checksum without contacting PostgreSQL. Once the reviewed schema exists in your database, `npm run db:seed` validates again and upserts records in batches. Rerunning it updates existing IDs and does not delete records absent from the source. The public catalog API still reads the JSON file; switching the API to PostgreSQL is a separate step.

| Route                                             | Purpose                                                                                                                                                                                 |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/health`                              | Process liveness                                                                                                                                                                        |
| `GET /api/v1/health/ready`                        | Database connectivity, with HTTP 503 when the check fails                                                                                                                               |
| `GET /api/v1/catalog/release`                     | Release ID, schema version, record count, SHA-256 and public media base URL                                                                                                             |
| `GET /api/v1/catalog/exercises?offset=0&limit=30` | Paginated free catalog with combinable `search`, `category`, and `equipment` filters. Search matches exercise names and IDs and accepts Persian and Arabic spelling and digit variants. |
| `GET /api/v1/catalog/exercises/:id`               | Free exercise detail with stable relative media paths                                                                                                                                   |
| `GET /api/v1/catalog/exercises/:id/related`       | Up to six exercise summaries ranked by shared target, muscle group, then body part. Matching equipment breaks ties within each group.                                                   |
| `POST /api/v1/auth/signup`                        | Create unverified account with `{ "phone", "password" }` (12–128 characters)                                                                                                            |
| `POST /api/v1/auth/login`                         | Sign in with phone and password                                                                                                                                                         |
| `POST /api/v1/auth/refresh`                       | Rotate refresh token with `{ "refreshToken" }`                                                                                                                                          |
| `POST /api/v1/auth/logout`                        | Revoke session with `{ "refreshToken" }`                                                                                                                                                |
| `GET /api/v1/users/me`                            | Current account with `Authorization: Bearer <accessToken>`                                                                                                                              |
| `POST /api/v1/auth/verification/request`          | Authenticated account requests a dev-only terminal code                                                                                                                                 |
| `POST /api/v1/auth/verification/confirm`          | Authenticated account submits `{ "code": "123456" }`                                                                                                                                    |
| `GET /api/v1/users/me/profile`                    | Verified account reads its fitness profile                                                                                                                                              |
| `PUT /api/v1/users/me/profile`                    | Verified account saves name, age, height, experience, goal, and required whole-kilogram `weightKg`. |
| `GET /api/v1/users/me/profile/weight`             | Return the verified member's current weight and up to 30 daily readings, newest first                                                                                                   |
| `PUT /api/v1/users/me/profile/weight`             | Save a whole-kilogram reading for the current Tehran calendar day and update the profile. Requires a completed profile.                                                                 |
| `GET /api/v1/users/me/program`                    | Verified member reads their manual program or receives `null`                                                                                                                           |
| `PUT /api/v1/users/me/program`                    | Verified member with a recorded profile weight saves one program with a title and exercise rows containing `exerciseId`, `day`, `sets`, and `reps`. |

### Upgrade an existing local database for member programs

Apply the additive upgrade to the local database configured in `apps/api/.env`, then regenerate the client and restart the API.

```sh
npm exec -w @gym-app/api -- prisma db execute --file prisma/upgrades/20261228-member-programs.sql
npm run generate -w @gym-app/api
npm run dev:api
```

The upgrade requires the existing `users` table. It adds a separate `member_programs` table keyed by user ID. Apply it once to an existing database or use the schema setup above for a fresh local database. Removing the table discards member programs, so back up saved programs before a rollback that drops it.

### Upgrade an existing local database for profile weight

Add the nullable column to the local database configured in `apps/api/.env`, then regenerate the client and restart the API. Existing profiles start with no recorded weight.

```sh
npm exec -w @gym-app/api -- prisma db execute --file prisma/upgrades/20261229-profile-weight.sql
npm exec -w @gym-app/api -- prisma db execute --file prisma/upgrades/20261229-profile-weight-history.sql
npm run generate -w @gym-app/api
npm run dev:api
```

The history upgrade starts with an empty history. Current weights saved before the upgrade remain visible. Recording weight from the profile or progress screen replaces the reading for that calendar day. Clearing the current profile weight preserves its historical readings.

Signup and login return `user`, `accessToken`, `refreshToken`, and `expiresIn` within the normal API envelope. Tokens are random values stored as SHA-256 digests on the server; access lasts 30 minutes and refresh lasts 30 days. Account requests have per-process IP rate limits. The terminal code is bound to the signed-in user and held only in this API process; restarting the process loses outstanding codes. Only set `PHONE_VERIFICATION_DRIVER=terminal` with `NODE_ENV=development`. On the mobile screen, sign up, find `code=...` in the API terminal, enter it, then fill in name, age, height in centimeters, experience (`beginner`, `intermediate`, `advanced`) and goal (`muscle_gain`, `fat_loss`, `strength`, `general_fitness`). Configure HTTPS and shared rate limiting before exposing the API beyond a single trusted development instance. Password reset and phone-number recovery require a future SMS verification flow. The mobile account screen needs `EXPO_PUBLIC_API_BASE_URL` set to the API origin; its tokens use OS secure storage. The new mobile source no longer reads its former SQLite profile or favorites.

Auth and profile request bodies use Nest DTOs and a global ValidationPipe. Unknown fields, malformed values and numeric strings in place of profile numbers return a 400 `VALIDATION_ERROR`; its `details` contains field names only, never submitted values. The phone number is normalized at the service boundary after DTO validation, including Persian and Arabic digits.

The mobile app now fetches paginated catalog data and exercise details from the API. The API's `CATALOG_RELEASE` and `EXERCISE_MEDIA_BASE_URL` must refer to the same published media release. Verify API and public media access on a real device before using the GitHub host in a Myket build.

## Staff accounts and coach programs

For an existing database provisioned from the previous Prisma schema, review the additive SQL in `prisma/upgrades/20261227-staff-programs.sql`, back up the target database, and run it once before deploying the new API. For a fresh disposable local database, the normal `prisma db push` applies the current schema directly.

```sh
npm run generate -w @gym-app/api
npm exec -w @gym-app/api -- prisma db execute --file prisma/upgrades/20261227-staff-programs.sql
npm run staff:invite -w @gym-app/api -- coach <phone>
```

Use `admin` in place of `coach` for an admin invitation. Choose a phone number without an existing account. The command prints a single-use code for private delivery to the intended recipient. It expires in 24 hours. Staff redeem it at `/admin/signup` and sign in at `/admin/login`. Coaches can also apply directly at `/admin/coach-signup`. An admin must approve any new coach at `/admin/coach-applications` before the coach can sign in to the staff panel. Reverting the application can leave the additive tables in place to preserve staff accounts and programs.

## Signup and coach approval

Member signup remains phone and password. Fitness data is collected on the verified profile endpoint. Existing profiles with no recorded weight remain readable and return `weightKg: null`. Supply a valid `weightKg` on the next profile save, or record it through the weight endpoint for an existing profile. Existing programs remain readable. Program writes return HTTP 409 until a profile weight is recorded.

Self-registered coaches submit `phone`, `password`, and optionally `details` to `POST /api/v1/staff/coach-applications`. A complete `details` object has this shape:

```json
{
  "fullName": "جواد رضایی",
  "city": "تهران",
  "coachingMode": "hybrid",
  "specialty": "بدنسازی",
  "experienceYears": 4,
  "bio": "مربی تمرین مقاومتی و آمادگی جسمانی"
}
```

`coachingMode` accepts `in_person`, `online`, or `hybrid`. The optional `certificate` field is self-reported text for the certificate title, issuer, or reference. A pending coach can use `POST /api/v1/auth/login` for an account session, then read or complete their own application with `GET` or `PUT /api/v1/staff/coach-applications/me`. The staff sign-in endpoint continues to block pending coaches. Admins can read pending details in the existing approval queue. An incomplete application returns HTTP 409 on approval. The additive migration preserves existing approvals and does not fabricate a weight for existing members.

Apply the current migrations with `npm run db:migrate:deploy -w @gym-app/api` before deploying this API. Clients that previously omitted weight on profile saves must send it. Coach signup clients that submit credentials alone can create a pending application, then must supply details before an admin can approve it.

## VPS deployment

Use the [VPS runbook](../../docs/API_DEPLOYMENT.md) for versioned migrations, existing database baselining, HTTPS, monitoring, and backup recovery.
