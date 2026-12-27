# Olympic Web

Persian RTL Next.js App Router workspace for the Olympic landing page and admin dashboard.

From the repository root:

```sh
npm install
npm run dev:web
```

Open [the landing page](http://localhost:3001) or [the admin preview](http://localhost:3001/admin). The landing page runs independently of NestJS. The dashboard reads catalog release metadata and supports searching and paging through published exercises.

To connect the dashboard, start the API with `npm run dev:api` after completing the [API setup](../api/README.md). The web server defaults to `http://127.0.0.1:3000/api/v1`. Copy `.env.example` to `.env.local` inside this workspace and adjust `OLYMPIC_API_BASE_URL` for a different API address.

The dashboard is available in development. Production requests to `/admin` return 404 until server-side admin authorization is implemented. Editing, review, and publishing are tracked under M7.

## Theme and base styles

The root layout sets Persian RTL and loads local Vazirmatn in regular (400) and bold (700). Both routes use the Olympic orange and the mobile light and dark palette. The theme follows the device color preference and falls back to dark.

Development and production builds use Next.js with Webpack. Tailwind CSS v4 runs through `postcss.config.mjs` and detects classes in the web workspace. `src/app/globals.css` loads Tailwind and defines the CSS-first theme, shared typography, keyboard focus and reduced-motion behavior.

Use `font-sans` for Vazirmatn, `bg-background text-foreground` for the page and `bg-surface rounded-panel` for panels. Use `bg-primary text-on-primary` for filled actions, `text-primary-text` for links and `min-h-control rounded-control` for form controls. The color utilities adapt to the device theme.

## Checks

```sh
npm run lint -w @gym-app/web
npm run typecheck -w @gym-app/web
npm run test -w @gym-app/web
npm run build -w @gym-app/web
npm run start -w @gym-app/web
```
