# Roadmap

This plan starts from the **working Olympic Android app already published on Myket**. The first development stream is the API and phone accounts. The existing public `develop/media` files on GitHub are a temporary source for exercise images/GIFs, subject to device reachability and usage checks; the app must be able to switch to VPS storage later. Each verified account can receive one free AI-assisted program; later programs and tracking require a subscription. See [the feature plan](docs/FEATURE_PLAN.md) and [media delivery plan](docs/MEDIA_DELIVERY.md). Unchecked work is planned, not implemented.

## Production baseline and first safeguards

The published app has Persian/RTL exercise browsing, local SQLite catalog, a device-local profile and favorites. The source checkout now resolves media from GitHub; keep the published app functional throughout migration.

- [ ] Record current Myket build/version, install size, startup/search behavior, offline behavior and update path on a real device.
- [ ] Establish reproducible lint, typecheck, tests and release builds; check current catalog IDs and media paths.
- [ ] Define a staged rollout, monitoring and rollback before removing bundled assets or changing onboarding.

This is the short entry checklist for M1, not a separate feature milestone that delays the API.

## M1 — API, phone accounts and smaller app delivery

**Goal:** A user can create an account, and a smaller app can browse free exercises with temporary GitHub-hosted media.

### API and identity

In progress: Prisma models for users/sessions/profile, phone/password signup/login, development-only terminal verification and a separate mobile account screen. Database provisioning is pending. SMS ownership verification, recovery, production abuse controls, device tests and release checks remain open, so the M1 exit criteria are not met.

- [ ] Set up a NestJS modular API, PostgreSQL, migrations, HTTPS, environment secrets, backups, logs without sensitive payloads and health checks on the VPS.
- [ ] Choose phone sign-in (password, OTP or both), launch countries, SMS provider, verification and account recovery. Normalize phone numbers and handle Persian digits.
- [ ] Implement signup, phone verification, login, refresh/revocation and logout; protect user-owned routes and limit abuse.
- [ ] Keep free exercise browsing available without an account. Explain how the existing device-local profile/favorites relate to a new account before migrating anything.
- [ ] Add versioned API contracts, validation and tests for authentication, ownership, replay, expiry and error responses.

### Catalog and media migration

- [ ] Choose the single published source for catalog metadata and immutable release IDs; preserve all stable exercise IDs and relative media paths through a controlled mapping.
- [ ] Verify public `develop/media` access from release Android devices and the target networks. Use direct, immutable file URLs pinned to a release commit; do not make a GitHub API request for each image or GIF.
- [ ] Publish a versioned catalog manifest with schema version, checksum, record count and media base URL; check every referenced file before release.
- [ ] Change the mobile app to fetch catalog releases and media, cache recently viewed exercises on-device, and show clear loading/offline/failure states. First view of an uncached exercise requires a connection.
- [ ] Release in stages: verify remote catalog/media while the existing bundle is available; measure size, traffic, error rates and load performance; only then ship a smaller build without bundled GIFs/images. Keep rollback to the last compatible release.
- [ ] Keep hosting behind a configurable media base URL/manifest. Define the traffic, reliability or policy trigger for moving files to VPS storage, and test that switch without changing exercise IDs.

**Exit:** Phone accounts work end to end; every free exercise resolves to published metadata and reachable media; the smaller Myket build passes device checks and the previous release remains recoverable. Browsing does not require a subscription.

## M2 — Fitness profile and one free AI-assisted program

**Goal:** Every verified account can generate one useful training program for free, then review and activate it.

- [ ] Collect goal, experience, schedule, session length, equipment, optional current/target weight, preferences and movement limitations with privacy controls.
- [ ] Define supported program templates, volume/frequency, progression and session duration rules. Keep numeric decisions deterministic.
- [ ] Choose AI provider, consent, server-side key handling, cost/time limits and evaluation cases for program generation. The model may suggest structure and explain choices; validate every field and published exercise ID before saving.
- [ ] Define the free allowance as **one successfully generated, reviewable program per verified account**. Make requests idempotent; failed or invalid generation does not consume the allowance. Decide whether editing the same program and regeneration count as another program.
- [ ] Build Persian RTL draft preview, correction/retry, acceptance and activation. Give users a clear path to subscription for subsequent programs.
- [ ] Test valid and adversarial model outputs, constraints, catalog IDs, quota races/retries, account ownership, cost limits and Persian quality.

**Exit:** A verified user can receive and review one valid AI-assisted program without paying. No malformed or invented exercise reaches an active plan, and a failed request does not use the free allowance.

## M3 — Myket subscription and additional programs

**Goal:** A subscriber can create more programs, while free exercise browsing and the first program remain available.

- [ ] Define Myket product IDs, price/period and exact access matrix. Confirm current billing requirements and Expo/React Native integration; decide renewal, cancellation, refund and grace-period behavior.
- [ ] Implement purchase, server verification, restore and account-scoped entitlement. Never grant premium access from a local flag or unverified receipt.
- [ ] Check free-program allowance and premium entitlement atomically on the API for each new generation; prevent concurrent requests from obtaining extra free plans.
- [ ] Add Persian subscription screen, clear terms, paywall for subsequent plans and future premium areas, restore purchase and error/retry states.
- [ ] Test active/expired/refunded purchases, lost network, replay, reinstall, multiple devices, delayed store updates and quota transitions.

**Exit:** A user can still read their first program and browse movements without paying; additional programs require a valid server-side entitlement, and purchase restoration works.

## M4 — Premium workout logging and offline sync

- [ ] Separate planned exercises from actual sessions and sets; support session lifecycle, reps, load, notes and history.
- [ ] Save sets on-device immediately, then sync with operation IDs, idempotency, retries and documented conflict rules.
- [ ] Enforce account ownership and subscription on server writes; define whether locally recorded data stays readable after expiry.
- [ ] Test airplane mode, app restart, interrupted sync and two-device conflicts.

**Exit:** Subscribers can log workouts offline and later sync without losing or duplicating sets.

## M5 — Premium habits, nutrition and progress

- [ ] Add daily sleep, training and meal entries, optional weight check-ins, recent history and date/time-zone rules.
- [ ] Decide simple meal notes versus a sourced food diary; add food units, serving conversion and deterministic macros only with reliable source data.
- [ ] Show training consistency, strength and body trends with transparent calculations and missing-data states.
- [ ] Add privacy export/deletion and retention behavior; enforce entitlements without deleting user records when a subscription expires.

**Exit:** Subscribers can record and understand their habits and progress; estimated nutrition is labeled.

## M6 — Premium grounded AI coach

- [ ] Extend the M2 program-provider foundation with region/retention review, scoped coaching tools, prompt versions, budgets and a separate evaluation dataset.
- [ ] Give the coach scoped read tools for published exercises and authorized program/workout/habit data. Validate structured output and catalog IDs.
- [ ] Keep program rules and numeric calculations deterministic; AI may explain or suggest, but cannot activate a change without user review.
- [ ] Evaluate Persian quality, grounding, safety, privacy, latency and cost; enforce premium entitlement and usage limits server-side.

**Exit:** Subscribers receive grounded suggestions without invented app records or unreviewed consequential writes.

## M7 — Adaptive coaching and content operations

- [ ] Add explainable progression/deload suggestions using workout and recovery history, with user approval and program versioning.
- [ ] Build protected admin review, catalog enrichment and immutable dataset publication with audit trail and rollback.
- [ ] Keep AI-enriched exercise and safety content in draft until human review.

**Exit:** Recommendations and dataset releases are validated, auditable and reversible.

## Media-host migration trigger

Before GitHub file delivery becomes unreliable, expensive in bandwidth, or unsuitable for the app's traffic, move the same versioned release files to VPS storage over HTTPS. Validate all checksums and paths, switch the manifest/base URL, monitor failures and keep the previous host available for rollback. This hosting change does not require new exercise IDs or a new training-program schema.

## Definition of done for every milestone

- Acceptance criteria, lint, typecheck, tests, build and relevant Myket/device flows are run and recorded honestly.
- API/schema and app update compatibility, data migration, backup and rollback are documented.
- Free/premium authorization, phone/health data privacy, Persian RTL, accessibility and offline/failure states are checked.
- No secrets or private user data are committed or sent to logs by default.
