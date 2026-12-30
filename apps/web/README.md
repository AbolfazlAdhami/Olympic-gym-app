# Olympic Web

Persian RTL Next.js App Router workspace for the Olympic landing page and admin dashboard.

From the repository root:

```sh
npm install
npm run dev:web
```

Open [the landing page](http://localhost:3000) or [staff sign-in](http://localhost:3000/admin/login). The landing page runs independently of NestJS. The staff dashboard requires the API.

To connect the dashboard, complete the [API setup and staff invitation steps](../api/README.md), then start the API with `npm run dev:api`. The web server defaults to `http://127.0.0.1:3001/api/v1`. Copy `.env.example` to `.env.local` inside this workspace and adjust `OLYMPIC_API_BASE_URL` for a different API address.

Admins redeem an invitation at [staff signup](http://localhost:3000/admin/signup) and land at `/admin` after signing in. Coaches can apply at [coach signup](http://localhost:3000/admin/coach-signup). An admin approves new coaches under **درخواست‌های مربی‌گری**. Approved coaches sign in at `/admin/login` and land at `/admin/coach`, where they can find published exercises and create, search, and open their own programs. Admins can view all staff programs.

Apply the current Prisma migrations before opening the account directories. From `/admin`, open **کاربران** or **مربی‌ها** to see registered accounts. Use the coach and member phone numbers in **مدیریت شاگردان مربی** to add or remove an assignment. A coach opens **شاگردان من** from their dashboard to see their assigned members.

## Folder structure

| Folder | Responsibility |
| --- | --- |
| `src/app` | Routes, metadata, and the root layout |
| `src/features/landing` | Public landing page and its assets |
| `src/features/catalog` | Exercise catalog requests, validation, and tests |
| `src/features/staff/auth` | Sign-in, signup, server actions, and staff sessions |
| `src/features/staff/admin` | Admin overview |
| `src/features/staff/accounts` | User and student directories, assignments, coach approval |
| `src/features/staff/programs` | Coach dashboard, program editor, saved programs, and contracts |
| `src/components/ui` | Shared components with exported native-element prop types |
| `src/lib` | Shared utilities |
| `src/styles` | Global styles, theme tokens, and theme checks |

Keep route metadata in `app`, and keep page components, actions, and feature-specific tests with their feature. Use `InputField` for labeled controls and optional field errors, and `FormMessage` for form status and error feedback.

| Import | Usage |
| --- | --- |
| `@features/staff/admin` | Feature entry point with named exports from `index.ts` |
| `@ui` | Shared components and their prop types |
| `@endpoints` | Relative API paths for catalog and staff requests |
| `@/lib/api` | Shared utilities under `src` |

Each `page.tsx` declares a default-exported `Page` function and renders the feature component through its named import. Use Next.js `PageProps<"/route">` when reading `params` or `searchParams`, and await those values at the route before passing them to a feature. Declare route metadata and segment configuration in the route file when needed. Import server sessions and actions directly from their own modules.

## Theme and base styles

The root layout sets Persian RTL and loads local Vazirmatn in regular (400) and bold (700). Both routes use the Olympic orange and the mobile light and dark palette. The theme follows the device color preference and falls back to dark.

Development and production builds use Next.js with Webpack. Tailwind CSS v4 runs through `postcss.config.mjs` and detects classes in the web workspace. `src/styles/globals.css` loads Tailwind and defines the CSS-first theme, shared typography, keyboard focus and reduced-motion behavior.

The staff screens use locally maintained shadcn/ui primitives under `src/components/ui`. `components.json` maps the shadcn CLI to the existing RTL theme and component paths.

Use `font-sans` for Vazirmatn, `bg-background text-foreground` for the page and `bg-surface rounded-panel` for panels. Use `bg-primary text-on-primary` for filled actions, `text-primary-text` for links and `min-h-control rounded-control` for form controls. The color utilities adapt to the device theme.

## Checks

```sh
npm run lint -w @gym-app/web
npm run typecheck -w @gym-app/web
npm run test -w @gym-app/web
npm run build -w @gym-app/web
npm run start -w @gym-app/web
```

From the repository root, run `npm run test:staff-dashboards` to check the admin directory, student assignments, and saved-program ownership and pagination. Run `npm run test:coach-signup` to check signup, pending access restrictions, admin approval, and program creation after approval. Both commands require the project's Node version, installed npm dependencies, OpenSSL, and Docker. Each uses a disposable PostgreSQL 17 database, isolated Next.js build, and temporary ports, then cleans up on exit. `npm run test:staff-pagination` remains an alias for the dashboard checks.
