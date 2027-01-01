# Roadmap

This plan starts from the **working Olympic Android app already published on Myket**. The first development stream is the API and phone accounts. The existing public `develop/media` files on GitHub are a temporary source for exercise images/GIFs, subject to device reachability and usage checks; the app must be able to switch to VPS storage later. The plan includes one free AI-assisted program per verified account, with a subscription for later programs and tracking. See [the feature plan](docs/FEATURE_PLAN.md) and [media delivery plan](docs/MEDIA_DELIVERY.md). Checked items are complete at the scope stated. Open items may have partial implementation.

## Production baseline and first safeguards

The published app has Persian/RTL exercise browsing, local SQLite catalog, a device-local profile and favorites. The source checkout now resolves media from GitHub; keep the published app functional throughout migration.

- [ ] Record current Myket build/version, install size, startup/search behavior, offline behavior and update path on a real device.
- [x] Run mobile lint, API and mobile typechecks, and automated tests from the workspace. The 2026-12-16 review passed 16 API tests and 7 mobile tests.
- [x] Validate the 1,324 stable catalog IDs and check that all referenced image and GIF paths exist in the checkout.
- [ ] Run and record a reproducible Android release build for Myket.
- [ ] Check the floating tab bar and bottom safe area on cold launch and after returning to the app. Test light and dark themes with gesture and three-button navigation on Android and the home indicator on iOS.
- [x] Add an امکانات tab with separate preview routes for programs, nutrition, habits, and progress. Their workflows remain tracked in the milestones below.
- [x] Add a Persian home screen with sign-up and sign-in after onboarding, account and exercise shortcuts for signed-in users, and previews for programs, nutrition, habits, progress, and Myket plans and payment.
- [ ] Verify first launch, signup, sign-out, preview navigation, and protected exercise routes on Android in light and dark modes.
- [x] Set Persian tab and onboarding order, directional navigation icons, and Android stack transitions.
- [ ] Verify the [Android RTL navigation checks](docs/DEVELOPMENT.md#android-rtl-navigation-checks) with both left-to-right and right-to-left system languages.
- [ ] Define a staged rollout, monitoring and rollback before removing bundled assets or changing onboarding.
- [x] Establish typed mobile UI primitives for actions, fields, typography, surfaces, and layout. Use them in the profile and account flow.
- [x] Redesign the mobile home, profile, and exercise catalog with a photo-led home, grouped shortcuts, and a responsive exercise grid.
- [x] Align onboarding, account entry, and HomeDashboard layouts. Use equal grid columns where space permits and stack content for narrow screens or larger text.
- [ ] Verify the mobile UI primitives on Android and iOS, then adopt them in the remaining mobile sections.

This is the short entry checklist for M1, not a separate feature milestone that delays the API.

## M1 — API, phone accounts and smaller app delivery

**Goal:** In V1, users sign up or sign in with a phone number and password before using the main mobile app. Signed-in users can browse exercises for free in the smaller app, which uses temporary GitHub-hosted media. SMS verification is planned for a later release.

### API and identity

- [x] Set up the modular NestJS API, local PostgreSQL 17 in Compose, Prisma 7 models and a development seed. Local provisioning used `prisma db push`; the exercise seed was verified with 1,324 rows.
- [x] Add a versioned database baseline, a database readiness endpoint, and the [VPS deployment and recovery runbook](docs/API_DEPLOYMENT.md).
- [x] Rehearse a fresh migration and backup restore on PostgreSQL 17. The project owner confirmed that `npm run db:rehearse` passed on 2026-12-30. It verifies migration status, the restored schema, and all 1,324 seeded exercise rows.
- [ ] Rehearse baselining a restored copy of an existing database if the deployment target already has data. Verify API sign-in against the restored staging database.
- [ ] Configure the production VPS and verify HTTPS, secrets, monitoring, and logs without sensitive payloads.
- [x] Implement phone-number and password signup/sign-in, including normalization of Persian and Arabic digits and support for Iranian local numbers.
- [x] Implement development-only terminal verification, refresh-token rotation and revocation, sign-out, and account-scoped profile access. Add per-process request limits for auth.
- [x] Add Persian onboarding, mobile signup/sign-in and phone code entry, and secure token storage.
- [x] Verify that the mobile signup and sign-in forms remain usable with the keyboard open in Expo. Confirmed by the project owner.
- [ ] Verify keyboard scrolling and focus transitions on both the Android emulator and iOS.
- [x] Add versioned API routes, request DTO validation, development Swagger docs, and automated coverage for session rotation/revocation, terminal-code expiry and reuse, profile ownership and validation errors.
- [x] Admit signed-in users immediately after phone/password signup or sign-in, including to the main tabs and exercise detail routes. Keep terminal verification optional in development account settings.
- [x] Verify mobile phone/password signup and returning-user sign-in. Confirmed by the project owner on 2026-12-28.
- [x] Route signed-out users to sign-in when opening a tab or exercise link. Admit signed-in users before phone verification and without a subscription.
- [ ] Run the [Android catalog access checks](docs/DEVELOPMENT.md#android-catalog-access-checks) for signed-out and signed-in users.
- [x] Document the current treatment of device-local profiles and favorites and verify exercise ID compatibility with the legacy seed. See [the Myket upgrade checks](docs/MEDIA_DELIVERY.md#myket-upgrade-checks).
- [ ] Verify an in-place Android upgrade from the published Myket build and resolve legacy profile and favorites access before rolling out the smaller build.

### Catalog and media migration

- [x] Use `data/exercises.fa.json` as the published catalog source, with stable IDs and relative media paths. Expose a versioned release endpoint with schema version, checksum, record count and media base URL.
- [x] Fetch catalog pages and details from the API on mobile, resolve media against the configured base URL, and cache viewed images/GIFs on disk. The default host uses direct GitHub raw URLs pinned to a commit.
- [x] Verify that the pinned Git commit tracks all 2,648 JPG and GIF paths referenced by the published catalog. Checked on 2026-12-28.
- [ ] Verify representative JPG and GIF requests from a release Android build on target networks. See [the pinned media checks](docs/MEDIA_DELIVERY.md#pinned-media-checks).
- [x] Cache the 20 most recently viewed exercise details and show saved details when the catalog is unavailable during a signed-in session.
- [x] Redesign the Persian exercise detail screen and show up to six related exercises from the published catalog when online.
- [x] Refresh Persian exercise cards with thumbnails, target muscles, and equipment. Support search by name or ID and combine body-area and equipment filters across the online catalog and saved exercises.
- [x] Verify localized search and combined filters with automated tests. The 2026-12-28 catalog update passed all 49 workspace tests, mobile lint, typechecking, configured builds, and an Android bundle export.
- [ ] Verify search, filter selection and reset, pagination, and card navigation in light and dark mode on Android. See [the catalog device checks](docs/DEVELOPMENT.md#exercise-catalog-device-checks).
- [ ] Verify offline detail loading, an uncached exercise, media reuse and retry after reconnecting on Android. See [the offline detail checks](docs/MEDIA_DELIVERY.md#offline-exercise-detail-checks).
- [ ] Release in stages: verify remote catalog/media while the existing bundle is available; measure size, traffic, error rates and load performance; only then ship a smaller build without bundled GIFs/images. Keep rollback to the last compatible release.
- [ ] Test switching the configurable media base URL to VPS storage without changing exercise IDs. See the migration trigger below.

**Exit:** Phone/password signup and sign-in work end to end. Signed-in users can browse all exercises without a subscription or an SMS code. Every exercise resolves to published metadata and reachable media, the smaller Myket build passes device checks, and the previous release remains recoverable.

### Post-V1 account security

- [ ] Decide launch countries and select an SMS provider. Implement production SMS verification and abuse controls, then verify the flow on Android, including for accounts created in V1.
- [ ] Implement production account recovery and verify the recovery flow on Android.

## M2 — Fitness profile and one free AI-assisted program

**Goal:** Every verified account can generate one useful training program for free, then review and activate it.

- [x] Let verified users load and edit a basic fitness profile with name, age, height, training goal and experience.
- [x] Use numbered RTL rulers with a fixed center marker for age and height in the mobile fitness profile. Preserve saved measurements and require explicit selection for new profiles.
- [x] Add optional current body weight in kilograms to the fitness profile with the same ruler and a clear action.
- [x] Require a current weight on verified profile and member program saves in the API. Preserve reads of legacy profiles and programs.
- [x] Open weight progress from Home and the fitness profile. Record one weight per Tehran calendar day and display recent readings and their change over time.
- [ ] Verify on Android and PostgreSQL that a same-day weight correction updates the chart and current profile weight.
- [x] Let a verified member open the program editor from home and save or update one manual training program with catalog exercises, training days, sets, and reps.
- [ ] Verify on Android that a verified member can save a program, reopen it after relaunch, and edit it. Check ownership with a second member against PostgreSQL.
- [ ] Extend the fitness profile with schedule, session length, equipment, optional target weight, preferences and movement limitations with privacy controls.
- [ ] Define supported program templates, volume/frequency, progression and session duration rules. Keep numeric decisions deterministic.
- [ ] Choose AI provider, consent, server-side key handling, cost/time limits and evaluation cases for program generation. The model may suggest structure and explain choices; validate every field and published exercise ID before saving.
- [ ] Define the free allowance as **one successfully generated, reviewable program per verified account**. Make requests idempotent; failed or invalid generation does not consume the allowance. Decide whether editing the same program and regeneration count as another program.
- [ ] Build Persian RTL draft preview, correction/retry, acceptance and activation. Give users a clear path to subscription for subsequent programs.
- [ ] Test valid and adversarial model outputs, constraints, catalog IDs, quota races/retries, account ownership, cost limits and Persian quality.

**Exit:** A verified user can receive and review one valid AI-assisted program without paying. No malformed or invented exercise reaches an active plan, and a failed request does not use the free allowance.

## M3 — Myket subscription and additional programs

**Goal:** A subscriber can create more programs, while free exercise browsing and the first program remain available.

- [x] Preview Free, Pro and Coach on the web landing page using the [monetization policy](docs/MONETIZATION.md). Mark upcoming subscription features as coming soon.
- [ ] Load published plan prices and limits from the API when the plan catalog is available.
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

- [ ] Add daily sleep, training and meal entries, recent history and date/time-zone rules.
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

- [x] Add the Next.js landing page and a local read-only dashboard that previews published catalog data.
- [ ] Fix and verify the web app setup.
  - [x] Add the web workspace dependencies to the root lockfile and confirm that Next.js 16.5.3 and Tailwind CSS 4.3.5 are installed.
  - [ ] Verify a clean install from the root lockfile. The isolated root `npm ci` on 2026-12-27 could not download uncached packages because the npm registry did not resolve.
  - [x] Check the landing page and development admin preview in Chrome. Verify generated Tailwind styles, local Vazirmatn weights 400 and 700, and Persian RTL in light and dark mode using the built landing page. The admin preview rendered its catalog-unavailable state.
  - [x] Run the web workspace lint, typecheck, tests, and production build. All passed on 2026-12-27 with Webpack and Tailwind's PostCSS plugin.
- [x] Add shadcn/ui-based staff sign-in and invitation signup, server-enforced admin and coach roles, and coach search and creation of saved programs using published catalog exercises.
- [x] Apply the staff schema upgrade to local PostgreSQL, redeem an admin invitation, and sign in as an admin in the browser. Confirmed by the project owner.
- [x] Cover coach invitation redemption, sign-in, program creation, and program permissions in API service tests. The two-coach fixture verifies that each coach can list and open their own programs and that admins can open both coaches' programs.
- [x] Add saved-program pagination to the staff API and web panel. Apply role permissions before pagination and keep program search independent of exercise browsing.
- [x] Add an admin account and coach directory and a separate coach dashboard with assigned students, exercises, and program creation. Admins can add or remove links between coaches and existing members.
- [x] Add public coach signup and an admin approval queue. Require approval before staff dashboard access, student assignment, or program creation. Add separate PostgreSQL automation commands for dashboards and coach approval.
- [x] Require completed coach details before API approval and accept an optional self-reported certificate. Preserve existing staff approvals.
- [x] Verify public coach registration in the browser against PostgreSQL 17. A coach registered without a certificate, was blocked from the dashboard while pending, then signed in after admin approval and saved and reopened a training program.
- [x] Verify that an existing pending coach can complete an application in the browser and that the admin can review the submitted details, including the optional certificate.
- [ ] Update the mobile profile to submit the required weight field and verify the flow end to end.
- [x] Add a print layout for saved training programs in the staff web panel. The browser can also save the print view as a PDF.
- [x] Run `npm run test:staff-dashboards` and `npm run test:coach-signup` against local PostgreSQL 17. Both passed with all four migrations applied to disposable databases.
- [ ] Verify coach invitation redemption and role routing in the browser. Create a saved program as a coach and verify that the coach sees only their own programs and the admin can view all saved programs.
  - This workspace could not reach Docker, PostgreSQL, or the local app ports during verification.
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
