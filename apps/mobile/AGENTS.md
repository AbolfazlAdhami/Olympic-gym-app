This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Mobile product and design quality

- Before changing a screen, inspect its route, neighboring screens, shared UI primitives, theme tokens, and existing interaction patterns. Keep the experience recognizable as one app while making each screen purposeful and visually considered.
- Design for the actual phone context: one clear primary action, comfortable thumb reach, readable Persian line lengths, deliberate vertical rhythm, and content that adapts to narrow screens and larger system text.
- Treat RTL as a layout and interaction requirement. Verify text alignment, row order, directional icons, back behavior, gestures, and mixed Persian/Latin/numeric content. Keep exercise images, anatomy, and numeric meaning in their natural orientation.
- Compose screens from existing primitives and semantic theme tokens. Avoid one-off colors, arbitrary spacing, repeated card wrappers, and decorative effects that reduce clarity. Add or adjust shared primitives when the same need appears across screens.
- Give every asynchronous flow explicit loading, success, empty, error, and retry behavior as applicable. Preserve user input across recoverable failures and prevent duplicate submissions.
- Keep screen components focused: extract reusable presentation or interaction logic when it improves readability, but avoid abstraction that hides simple one-screen behavior. Derive values instead of maintaining duplicate state.
- Use accessible labels and roles, visible focus/error states, suitable touch targets, and screen-reader-friendly names for icon-only actions. Support reduced motion when adding animation.
- Check the implementation in both themes and with the keyboard open when relevant. Report device-only verification accurately; lint/typecheck do not replace a platform smoke check.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the installed `expo` and `react-native` versions from `package.json` and confirm them against the lockfile when needed.
2. Read the matching versioned Expo docs at `https://docs.expo.dev/versions/v<major>.0.0/` and the official React Native docs for the installed version at `https://reactnative.dev/docs/`. Check the specific API page and any Expo compatibility guidance; never implement framework behavior from memory alone.
3. Use `https://docs.expo.dev/llms.txt` to find the relevant Expo guide when needed, then follow its links to the specific page. If version-matched docs cannot be found or reached, do not guess at the framework API; continue only with independent work.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
