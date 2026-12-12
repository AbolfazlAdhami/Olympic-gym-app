# Feature plan

This document lists product features and access rules. `ROADMAP.md` is the implementation checklist. The current Android app is already published on Myket and working. No backend, subscription integration, AI provider or SMS provider is implemented in this repository yet.

## Current app baseline

The published Myket app has a Persian, RTL exercise library, search and filters, exercise details, a device-local profile and favorites. Its SQLite exercise catalog contains 1,324 stable IDs. The local profile asks for a name and email but is **not** an online account. The current source checkout has media under root `media/`; the mobile resolver now points to a commit-pinned GitHub test release, while the local SQLite dataset remains. A NestJS read-only catalog API foundation exists; server authentication, subscription, training program, workout log, sleep or food diary, and model-backed coach do not yet exist.

The repository's media source is about **125 MB of GIFs** and **11 MB of images**; the mobile Persian catalog JSON is about **1.7 MB** (directory disk usage, not the exact APK size). Media is the main size driver. The test resolver uses the existing GitHub files; the public URLs returned successfully in a development network check, but real-device verification is still required. VPS storage is the later migration target. See [media delivery](MEDIA_DELIVERY.md). Decide how an existing local profile and favorites are linked, exported or kept local before changing onboarding or deleting local records.

## Free and premium access

| Access | Proposed features | Account required? |
| --- | --- | --- |
| Free without account | Browse/search/filter exercises; read Persian details and view images/GIFs | No |
| Free with account | One AI-assisted training program, its preview and access to that saved program; account and subscription management | Verified account |
| Premium | New programs after the first one; workout/weight logging and sync; sleep/food habits, nutrition, progress and ongoing AI coaching as each feature ships | Yes, active server-verified entitlement |

Count the free allowance on the API per verified account, not per device or app install. A failed, timed-out or invalid generation does not spend it. Treat the first successfully generated, reviewable program as the proposed count point; the edit/regenerate policy still needs a decision. A user should retain read access to an already generated program when the subscription expires. The existing local favorites already work in the published app; their future entitlement and migration are a separate decision. Do not silently remove saved favorites during an update.

## Proposed user features

| Area | First usable release | Later extension |
| --- | --- | --- |
| Account | Phone-based signup/sign-in, verified phone ownership, secure sessions, sign-out, account recovery and deletion | Multiple sign-in methods, device management |
| Catalog delivery | Versioned API/manifest and temporary direct GitHub media URLs; smaller app bundle and cache of recently viewed exercises | VPS storage migration, optional complete offline download |
| Subscription | Myket purchase/restore, server verification, account entitlement and paywall for later programs and tracking | More plans, promotions or other stores after policy review |
| Fitness profile | Goal, experience, training days, session length, equipment, current/target weight, preferences and movement limitations | Muscle priorities, readiness and more granular constraints |
| Training plan | One free AI-assisted draft per verified account, validated against published exercise IDs and deterministic rules; weekly schedule, explanation, review and activation | More plans for subscribers, exercise swaps, version history and progression |
| Workout | Start/finish session; record actual sets, reps and load; history; offline persistence and safe sync | Rest timer, RIR/RPE, substitutions, records and richer gym mode |
| Daily habits | Sleep duration, training completion/duration, meal count or simple meal notes, body-weight check-ins | Sleep quality, recovery/readiness and trend-based prompts |
| Nutrition | Food source and units, food/meal logging, deterministic daily calories/macros | Recipes, richer Persian food coverage and reviewed meal suggestions |
| Progress | Training consistency, body-weight trend and exercise history | Volume, strength records, measurements and optional photos |
| AI coach | Persian answers grounded in approved catalog, the user's authorized data and program rules; clearly marked suggestions | Adaptive recommendations after sufficient history and evaluation |
| Content admin | Dataset audit, review and release process for exercise quality | AI-assisted enrichment, batch processing and rollback |

## Proposed rollout journey

1. An existing user updates the app without losing local favorites or access to the exercise library. The smaller build fetches the published catalog and temporarily loads media from a pinned GitHub release. Recently viewed exercises stay in a bounded cache; the first view of an uncached exercise requires internet.
2. Anyone can browse exercise search/details/media without signing in or paying. A verified account receives one free AI-assisted program.
3. The user signs up with a phone number and verifies possession through the selected SMS flow. The exact password/OTP combination for later sign-in remains a product decision.
4. The user enters fitness data and requests the free program. A server-side AI provider proposes/explains it; deterministic rules validate schedule, workload and every catalog ID before the user reviews and activates it.
5. A Myket subscription unlocks subsequent programs. Later releases add premium offline workout/weight logging and safe sync, followed by sleep/food habits and progress.
6. Once the records and evaluations are reliable, the AI coach can explain or suggest changes with consent and user review.

## Boundaries and data ownership

- A versioned published exercise catalog is the canonical source of exercise identity, independent of media host. Programs and workout logs reference stable published IDs; no invented IDs are accepted. The app caches recently viewed metadata/media and shows an offline message for uncached content.
- Temporarily use direct, commit-pinned public GitHub media files if device/network checks pass; later switch the base URL to HTTPS VPS storage. A release manifest records schema version, file paths, sizes and checksums; missing files block publication. Measure network use, app size and recovery before removing bundled media.
- PostgreSQL on the NestJS API owns account, entitlement, fitness profile, program, habit, workout and nutrition records. SQLite keeps offline cache and workout outbox on the device. Define sync and conflict rules before enabling cross-device edits.
- Myket starts purchase flow on Android; the backend verifies store purchase status, records account-scoped entitlement and checks it on every premium API operation. A separate account-scoped free-program allowance is checked atomically. The free catalog does not depend on a client subscription flag. The [official Myket React Native sample](https://github.com/myketstore/billing-sample-reactnative) is an integration reference to recheck at implementation time.
- Numeric totals (sets, volume, calories and macros) come from deterministic calculations. Model output is schema- and rule-validated, scoped to the signed-in user and reviewed before consequential changes.
- Health and fitness data is sensitive. Use least privilege, explicit optional AI consent, retention controls, export and deletion. Keep provider keys server-side.
- Persian is the primary UI language; identifiers and stored enum values remain language-neutral. Verify RTL layout, typography, accessibility and offline states on devices.

## Decisions needed before implementation

| Decision | Working proposal | Needed to finalize |
| --- | --- | --- |
| Phone sign-in | Verify phone at signup; then support password, OTP, or both according to product choice | Launch country, SMS provider, desired sign-in methods, recovery flow and SMS budget |
| Phone format | Store normalized international numbers; present a country-aware input | Initial countries and whether international signup is allowed |
| Media hosting | Test public GitHub raw URLs on target devices; use immutable release paths and a replaceable base URL; cache recent entries | Traffic/reliability threshold for VPS, host capacity, domain, bandwidth budget and cache size |
| Free program | One successfully generated, validated AI-assisted plan per verified account; invalid/failed requests are free to retry | Whether user edits or a requested regeneration consume another plan |
| Subscription | Later programs and tracking/habits/nutrition/coaching need server-verified Myket entitlement | Products, price/period, trial, expiration behavior and whether existing favorites stay free |
| Existing local profiles | Keep browsing and favorites available while offering an explicit link/migration flow | Whether favorites should sync and how current local profiles map to accounts |
| Daily eating log | Begin with meals/notes, then add a sourced food diary | Desired first-release detail: simple entries or full food search/macros |
| AI provider | Server-side adapter with consent, limits and evaluation starting with the free program | Provider/model, supported regions, cost and retention policy |
| Training scope | Start with beginner/intermediate resistance programs and a documented supported schedule | Exact goals, equipment sets, limitations and review criteria |

These are decisions, not implicit authorization to send SMS, charge users, call a paid model, publish content or migrate user data. The implementation sequence and acceptance gates are in [the roadmap](../ROADMAP.md).
