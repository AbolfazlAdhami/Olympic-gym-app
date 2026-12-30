# Agent Instructions

These instructions apply to AI coding agents working in this repository. Read the relevant docs before making changes.

## Start here
1. Read `README.md`.
2. Read `ROADMAP.md` and identify the current milestone/task.
3. Read the relevant architecture, domain, API, and security documents.
4. Inspect the existing code and tests before proposing or editing files.
5. Follow existing project conventions unless there is a documented reason to change them.

## Framework documentation is required
- Before implementing or changing framework APIs, first read the installed framework version from the app's `package.json` (and lockfile when needed), then consult official documentation for that version. Do not rely on model memory for framework behavior.
- For Next.js, read the matching guides shipped in `apps/web/node_modules/next/dist/docs/` first when installed, then verify against the official versioned Next.js documentation when needed.
- For NestJS, use the official NestJS documentation at `https://docs.nestjs.com/` and confirm the guidance matches the installed `@nestjs/*` major version.
- For React Native and Expo, use the official React Native docs for the installed React Native version and the versioned Expo docs for the installed Expo SDK. Check Expo's compatibility guidance before using native modules or APIs.
- Follow links from the official docs to the specific API being used. If the matching docs cannot be reached or found locally, pause framework-dependent implementation, state what documentation is unavailable, and continue only with independent work that does not depend on assumptions about that API.
- In the task summary, identify the documentation/version checked when framework APIs materially shaped the implementation.

## Core principles
- TypeScript-first for mobile, admin, API, and shared domain logic. The backend framework is NestJS (default Express adapter initially), not a standalone Express app. Follow Nest modules/controllers/providers/guards/pipes conventions.
- React Native for mobile; React for admin web.
- Python is for AI/data tasks and optional isolated services—not a second implementation of core business rules without a clear need.
- Prefer modular monolith architecture over microservices for initial versions.
- Preserve the exercise catalog as the canonical source of exercise identity.
- Use stable exercise IDs; never create fake IDs in generated plans.
- LLM outputs are untrusted inputs. Validate all structured output using schemas and domain rules.
- Do not let an LLM bypass authorization, safety, business constraints, or database validation.
- Persian-first, RTL-aware UX; keep internal identifiers and enum values language-neutral.
- Avoid unnecessary complexity and premature infrastructure.
- Add/update tests for behavior changes.
- Do not silently change schemas, API contracts, or persisted data formats.

## Coding rules
- Use strict TypeScript.
- Avoid `any`; use `unknown` and narrow it.
- Validate external inputs at boundaries.
- Keep domain logic separate from UI, database, and provider-specific code.
- Use clear, domain-specific names.
- Keep functions focused and reasonably small.
- Prefer dependency injection for infrastructure-dependent domain/application services.
- Avoid duplicated business logic across mobile, API, and admin. Shared packages should contain stable, reusable contracts/domain logic.
- Never hardcode secrets, API keys, credentials, or tokens.
- Never commit `.env`, local database files, user workout data, or private dataset exports.
- Keep migrations reversible where practical and document data migration risks.
- Avoid breaking changes without migration plans.
- Use accessible controls, readable Persian typography, and RTL-correct layout.
- Do not mirror exercise media or anatomical visuals simply because the UI is RTL.

## Senior engineering and product quality
- Start from the user's task and the current product behavior. Make the smallest complete change that fits the existing architecture; do not refactor neighboring code just because it could be cleaner.
- Prefer clear, direct code over clever abstractions. Introduce a helper, hook, component, or package when it gives a real boundary, removes repeated behavior, or makes a meaningful invariant easier to enforce.
- Keep one source of truth for domain rules and contracts. Share stable types and pure domain logic where useful, but do not couple mobile or web UI directly to API persistence models.
- Design for failure and state transitions: loading, empty, success, validation, offline, permission denied, and retry states should be intentional wherever relevant.
- Before adding a dependency, check whether the repository already has a suitable primitive or package. Explain the benefit and compatibility impact in the task summary.
- For visual work, inspect the existing screens, theme, typography, and shared components first. Build a coherent screen with hierarchy, spacing, contrast, readable Persian text, and a clear primary action. Use distinctive visual details only when they strengthen the product and remain consistent with the design system.
- Avoid placeholder-looking interfaces, excessive cards, decorative gradients, arbitrary icon use, and one-off styling that competes with the content. Prefer reusable design tokens and components; add a new token only when it represents a repeated design decision.
- Treat responsive behavior, accessibility, reduced motion, touch targets, and RTL as part of implementation rather than polish after the fact.
- Keep components focused. Separate rendering from data access and domain decisions; avoid oversized screen components, duplicated state, and effects that can be replaced by derived state or event handlers.

## AI-specific rules
- AI-generated exercise facts, nutrition facts, and safety content must be reviewed before publication unless sourced from an explicitly trusted provider with documented provenance.
- Provider API keys must only be used server-side.
- AI-generated program output must reference catalog exercise IDs.
- Validate JSON/schema, then validate semantic/business rules.
- Use deterministic calculations for calories/macros, volume, set totals, progression rules, and other numeric domain logic.
- Never claim certainty about medical diagnoses, injury treatment, or exact body-fat estimates.
- Store prompt/template versions, provider/model identifiers, and review state where appropriate.
- Make AI features observable and evaluate them with test/evaluation datasets.

## Data and privacy
- Apply least-privilege access.
- User health/fitness data is sensitive. Avoid logging full profile, measurements, photos, nutrition logs, or chat content by default.
- Use explicit consent for optional photos and AI processing.
- Support data export and deletion policies.
- Protect admin enrichment routes and published dataset workflows.

## Testing
- Unit-test domain rules and program generation.
- Test API validation, auth, authorization, and error contracts.
- Test offline workout behavior and sync conflicts.
- Test AI structured-output validation with good, malformed, and adversarial cases.
- Test RTL layouts and Persian localization.
- Run lint, typecheck, tests, and build before declaring a task complete.

## Agent task workflow
1. Summarize the task and constraints briefly.
2. Inspect related code and docs.
3. Propose the smallest appropriate implementation plan.
4. Implement only the task scope.
5. Add or update tests and documentation when the behavior or contract calls for it.
6. Run relevant checks when requested or needed to support the completion claim; report commands/results honestly.
7. List changed files, decisions, limitations, and suggested next task.

## Commit conventions
Use Conventional Commits, for example:
- `feat(exercises): add exercise enrichment review workflow`
- `feat(programs): generate beginner 3-day full-body plan`
- `feat(workouts): persist workout sets offline`
- `fix(api): validate program exercise identifiers`
- `docs(roadmap): define milestone one deliverables`

## Don't
- Don't build microservices prematurely.
- Don't use LLM output directly as trusted DB writes.
- Don't build a model from scratch in the initial roadmap.
- Don't add dependency/framework without explaining the benefit.
- Don't modify unrelated files.
- Don't claim tests passed unless you actually ran them.
