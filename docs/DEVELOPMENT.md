# Development Workflow

## Repository setup
- Inspect current repo before reorganizing.
- Choose and standardize package manager.
- Configure workspace packages.
- Set TypeScript strictness.
- Lint, format, test, and build.
- Establish environment variable validation.
- Add Docker Compose for local dependencies.
- Add CI workflow for lint/typecheck/tests/build.

## Branching and commits
- Use small feature branches or the team's agreed strategy.
- Conventional Commit messages.
- Keep changes focused and reviewable.

## Suggested task loop
1. Read docs and issue.
2. Inspect code and current tests.
3. Write acceptance criteria.
4. Plan implementation.
5. Implement minimal change.
6. Add tests.
7. Run targeted tests and full checks as appropriate.
8. Update docs.
9. Summarize changes, decisions, test results, and follow-up.

## Quality gates
- Typecheck.
- Lint.
- Unit tests.
- Integration tests for API/data boundaries.
- Mobile build or simulator smoke test for mobile changes.
- RTL/Persian layout test.
- Schema and migration validation.
- Security review for auth, AI, user data, or admin changes.

## Environment variables
Create `.env.example` with names and safe placeholders. Validate required variables at startup. Do not include real secrets. Keep local `.env` ignored.

## Mobile UI components

New screens can import the primitives and their prop types from `@/components/ui`. They use the Olympic palette, spacing, and typography from the app theme.

| Primitive | Props to use |
| --- | --- |
| `Button` | `variant`, `size`, `loading`, `disabled`, `fullWidth`, `icon`, `trailingIcon`, and native press props |
| `Input` | `label`, `hint`, `error`, `variant`, `disabled`, `fieldStyle`, and native input props such as `keyboardType` and `onSubmitEditing` |
| `Text` | `variant`, `tone`, and `align` alongside native text props |
| `Card` | `variant`, token-based `padding`, and native view props |
| `Stack` | `axis`, token-based `gap`, and native view props |

Use spacing, typography, and surface colors as the default. Choose outlines when a control needs a clearer boundary, and keep focus and error states visible. Give icon-only buttons an `accessibilityLabel`. Use `loading` for asynchronous actions and forward input refs for keyboard navigation. The profile screen demonstrates composition, and the account forms exercise field errors, focus, and loading controls.

## Mobile account diagnostics

Check onboarding and HomeDashboard on a narrow phone, in landscape, and with larger system text. Verify slide navigation, consistent horizontal gutters, equal shortcut widths within each row, and visible sign-in and signup actions.

#### Android RTL navigation checks

On a fresh Android install, check onboarding with the system language set to English, then repeat in a right-to-left system language. The slides cover the catalog, exercise guides, and account creation in that order. Swipe right to advance and left to go back. Verify the buttons, pagination dots from right to left, and vertical scrolling at large text sizes.

After signing in, read the bottom tabs from the right edge in this order: Home, Exercises, Features, Profile. Open login, an exercise, a feature preview, the training program, and weight progress. Verify that back controls sit on the right and point right, links to the next screen point left, and Android opens pushed screens from the left. Check that the exercise media, muscle and equipment images, and numeric inputs retain their orientation.

When testing signup or login, look for `[Olympic auth]` in the Expo development console. If `form.submitted` appears without `form.validated`, check the form validation messages. API logs show the request stage and HTTP status. For API rejection responses, the log can also show a request ID and known validation field names. Check `session.saved` to confirm that the app stored the session and can open the main tabs. For optional terminal-code testing, open account settings in a development build and check the verification events. These logs are development-only and exclude credentials, phone numbers, request and response bodies, and tokens.

The web app runs on `http://localhost:3000` and calls the API at `http://127.0.0.1:3001/api/v1` from the web server. For a physical phone running Expo on the same local network, set `EXPO_PUBLIC_API_BASE_URL` to `http://<computer-LAN-IP>:3001` without `/api/v1` and restart Expo after an environment change.

If `request.failed` reports `stage: network` and no HTTP status appears, start the API with `npm run dev:api` and verify `curl -fsS http://127.0.0.1:3001/api/v1/health` on the host. Then open the same path via the computer's LAN IP in the phone browser. The Android Emulator can also use `http://10.0.2.2:3001/api/v1/health`.

`npm run dev:api` compiles once at startup. After changing API routes, restart the running process and check `GET /api/v1/catalog/exercises/0001/related`. If an older process returns 404 for this route, the mobile app selects up to six suggestions from the first page of the exercise's category.

### Android catalog access checks

Use an Android emulator with a development build and a local API. Keep one test account unverified and without a subscription. The standalone app uses the `olympic-gym` scheme. To open the exercise tab and a known exercise, run:

```sh
adb shell am start -W -a android.intent.action.VIEW -d 'olympic-gym://exercises' com.abolfazl.olympicgym
adb shell am start -W -a android.intent.action.VIEW -d 'olympic-gym://exercise/0025' com.abolfazl.olympicgym
```

1. While signed out, test each link from a cold start and with the public home open. Both links should open sign-in directly, with no catalog screen visible during startup. Verify that a regular launch still opens onboarding or the public home, as appropriate.
2. Sign in with the test account and repeat. The first link should open the catalog and the second should open exercise `0025`, without a verification or subscription prompt.
3. Sign out and reopen both links. Check that Android Back does not reveal signed-in content.

## Exercise catalog device checks

Check that exercise cards use two columns when width and text size permit and a single column on narrow displays or at larger text sizes. In both themes, verify home shortcuts, profile navigation, and the exercise search and filter controls.

Restart the local API with `npm run dev:api` after updating catalog code. This request should return exercise `0025` and a total of one.

```sh
curl -fsS --get 'http://127.0.0.1:3001/api/v1/catalog/exercises' \
  --data-urlencode 'search=۰۰۲۵' \
  --data-urlencode 'category=chest' \
  --data-urlencode 'equipment=barbell'
```

1. On Android, sign in and search for `پرس سینه`, `پرس‌سينه`, and `۰۰۲۵`. Confirm that exercise `0025` appears in all three searches. Combine the chest and barbell filters, then switch to an incompatible body area and confirm the empty state. Clear the criteria and check that the full catalog returns.
2. Load a second page of results, then change the search or a filter. Confirm that the count reflects the new query and that rows from the earlier query do not appear in the new list.
3. In light and dark modes, check that card photos remain uncropped, long Persian names stay readable, and tapping a card opens the matching guide. Back navigation should return to the same search and filters.
4. Open a few guides, then disconnect with the app still signed in. Retry the catalog and confirm that the result count, search, and filters apply to the saved guides. Reconnect and retry to restore the full catalog.

## Fitness profile ruler checks

With a verified test account on Android or iOS, open the fitness profile. For a new profile, check that age and height require a selection. Drag each numbered ruler in both directions and release between two ticks. The nearest tick should line up with the fixed center marker. Check both endpoints, save, and reopen the screen to confirm that the saved values are centered. With a screen reader, check that both rulers announce their selected value and respond to increase and decrease actions.

Check that the optional weight ruler appears in kilograms. Save a weight, reopen the profile, and verify that the saved weight is centered. Clear the weight, save again, and verify that it reopens unset.

## Dataset changes
- Validate dataset against schema.
- Produce diff and report.
- Preserve stable IDs.
- Check referenced media.
- Update dataset release version.
- Document any breaking migration.

## AI feature changes
- Update schemas and tool contracts.
- Add evaluation cases.
- Test invalid and malicious model output.
- Check grounding and permission scope.
- Measure provider cost and latency.
