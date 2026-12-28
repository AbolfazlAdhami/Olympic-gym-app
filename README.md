# Bodybuilding AI Platform

A Persian-first, RTL bodybuilding platform that combines an enriched exercise catalog, personalized training programs, gym workout logging, nutrition tracking, progress analytics, and an AI coaching layer.

The current Android app is already published on Myket. The NestJS workspace provides public catalog endpoints and phone/password accounts using Prisma and PostgreSQL. Phone verification is available in local development, and production SMS verification and recovery still need implementation. The mobile source now fetches catalog pages and exercise details from the API, with media cached by `expo-image` after viewing. The local SQLite database, local profile, and local favorites have been removed from the source. Older installed builds may still contain their previous local data. The V1 mobile app requires sign-in with a phone number and password. Signed-in users can browse exercises without an SMS code or subscription. Each verified account is planned to receive one free AI-assisted program. Later programs and tracking require a subscription. See the [roadmap](ROADMAP.md), [feature plan](docs/FEATURE_PLAN.md) and [media delivery plan](docs/MEDIA_DELIVERY.md).

## Development setup

The repository uses npm workspaces: `apps/mobile`, `apps/api`, `apps/web` and `packages/shared`. Use the Node version in `.nvmrc` and run `npm install` at the repository root. See the [API setup](apps/api/README.md) for backend development. For local PostgreSQL 17 use `npm run db:up`, `npm run db:ready` and `npm run db:down`. The `npm run db:seed:check` command validates exercise data without writing to a database. The mobile app uses Expo SDK 54. Set `EXPO_PUBLIC_API_BASE_URL` as shown in the [mobile environment example](apps/mobile/.env.example) before browsing the catalog or signing in.

Run `npm run dev:web` for the Persian landing page at [localhost:3000](http://localhost:3000) and the [staff sign-in](http://localhost:3000/admin/login). The staff dashboard and coach program workspace require an invited account and a running API. See the [web setup](apps/web/README.md).

## Product vision
Build a trustworthy personal bodybuilding companion that can:
- Recommend structured programs based on goals, experience, available days, time, equipment, and limitations.
- Make workouts easy to log in the gym, including sets, reps, load, RIR/RPE, rest, and notes.
- Track strength, training consistency, body weight, and measurements over time.
- Provide food catalog, meals, nutrition targets, and food tracking.
- Use an LLM grounded in validated app data and program rules—not as an unconstrained workout generator.
- Maintain an admin tool for AI-assisted exercise data enrichment, validation, review, and publishing.

## Product pillars
1. Exercise intelligence and dataset operations.
2. Fitness profile and program generation.
3. Gym tracking and progressive overload.
4. Nutrition and food data.
5. AI bodybuilding coach and retrieval.
6. Analytics and adaptive coaching.

## Documentation
- [Product specification](docs/PRODUCT.md)
- [Roadmap](ROADMAP.md)
- [Feature plan and open product decisions](docs/FEATURE_PLAN.md)
- [Temporary media delivery and VPS migration](docs/MEDIA_DELIVERY.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Technology stack](docs/TECH_STACK.md)
- [Data model](docs/DATA_MODEL.md)
- [Exercise data and enrichment](docs/EXERCISE_DATA.md)
- [Program engine](docs/PROGRAM_ENGINE.md)
- [AI architecture](docs/AI_ARCHITECTURE.md)
- [API conventions](docs/API_CONVENTIONS.md)
- [Security and privacy](docs/SECURITY.md)
- [Development workflow](docs/DEVELOPMENT.md)
- [Agent instructions](AGENTS.md)

## Initial technology decisions
See `docs/TECH_STACK.md`. TypeScript/JavaScript is the primary product stack. Python is reserved for AI/data pipelines, experimentation, evaluation, and specialized services where it offers meaningful advantages.

## MVP success criteria
- User completes onboarding and receives a valid program.
- Program exercises resolve to existing catalog IDs.
- User can start, pause, resume, complete, and review workouts.
- Sets are reliably saved offline and synchronized.
- Progress history and basic analytics work.
- Admin can enrich, validate, review, and publish exercise dataset changes.
- AI responses are schema-validated, grounded, and auditable.
