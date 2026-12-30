# Security, Privacy, and Safety

## Secrets
- Provider keys, DB credentials, signing secrets, and storage credentials belong in secret management or protected environment configuration.
- Never place provider keys in mobile bundles, frontend environment variables that are client-exposed, source control, or logs.
- Separate development/staging/production secrets.
- Rotate keys and restrict provider account permissions.

## Authentication
- Secure session/token strategy.
- Refresh token rotation and revocation.
- Protect web against CSRF if cookie-based auth is used.
- Store mobile tokens in OS-backed secure storage.
- Enforce authorization server-side.
- Admin routes require separate roles/permissions and audit logging.
- Staff invitations expire after 24 hours, are stored as hashes, and bind a new account's phone and role. Redemption and account creation run in one transaction. Issue codes from the API operator CLI and share them privately. The public member signup flow grants no staff role.
- New coach accounts require administrator approval, including accounts created from coach invitations. Staff endpoints check approval on each authorized request, including requests made with a session from the member login. Existing staff memberships retain access when the approval migration is applied.
- Coach application details, including any optional certificate reference, are visible only to the applicant and reviewing admins. The approval endpoint requires a complete application and reviews are separate from phone verification.
- The web app stores staff tokens in HTTP-only cookies and uses secure cookies in production. Staff API requests verify current membership. Program reads are scoped to the creator for coaches. Staff audit logging remains open.
- Phone verification and recovery must be rate-limited and resistant to code replay and account enumeration; never treat an unverified number as owned by the account.

## Subscriptions and free allowance
- Verify Myket purchases on the server and keep entitlement state tied to the authenticated user. Reconcile renewal, expiry, cancellation and refunds; do not trust a mobile premium flag.
- One free AI-assisted program is an account-scoped allowance. Check and consume it atomically only after a valid, persisted program is generated; retries and concurrent requests must not create extra free plans or lose the allowance on failures.
- V1 mobile exercise browsing requires sign-in. Catalog API routes and published media remain public. The fitness profile API requires phone verification. Enforce premium access checks on every premium API operation.

## Fitness data privacy
- Collect the minimum data needed.
- Treat body measurements, photos, workout records, nutrition, and fitness profile as sensitive personal data.
- Consent and clear purpose for AI processing.
- Data retention controls, export, deletion, and account removal.
- Avoid personal data in analytics and logs.
- Protect photo storage and URLs; do not expose public photo access by default.

## AI security
- Prompt injection: retrieved content is untrusted; tool instructions are server-defined.
- Allowlist tools; validate arguments; enforce user scope.
- Bound tool calls, time, tokens, and cost.
- Never let model output execute code, SQL, or arbitrary URLs.
- Validate structured outputs and domain rules.
- Require confirmation for consequential writes.
- Track AI provider/model and prompt versions.
- Apply moderation/guardrails appropriate to content.

## Health and safety scope
- The app is fitness guidance, not medical diagnosis or treatment.
- Avoid asserting diagnoses or treating injuries.
- Users reporting pain, concerning symptoms, or medical conditions should be directed to qualified healthcare professionals.
- Nutrition estimates are estimates; avoid extreme or unsafe recommendations.
- AI content that affects safety must be reviewed and evaluated.

## Admin audit
Record who edited, approved, rejected, published, or rolled back content; retain before/after diffs where appropriate without logging unnecessary secrets or personal data.
