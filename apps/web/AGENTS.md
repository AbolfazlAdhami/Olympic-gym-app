This is the Next.js staff and public web application in a Persian-first product. Build responsive, accessible interfaces that share the product's visual language while respecting the web's wider layouts and interaction patterns.

## Engineering and design quality

- Read the current Next.js guidance below and inspect the route, adjacent features, shared components, and styles before making changes. Preserve the App Router and server/client boundaries already used by the app.
- Prefer server rendering and server actions for work that does not need browser interactivity. Keep client components small and use them only for interactive behavior; never expose secrets or privileged data to the browser.
- Keep domain and API access in the existing feature/lib boundaries. Avoid duplicate fetch logic, ad hoc response parsing, broad client state, and components that mix authorization, data orchestration, and presentation.
- Use the established UI components, theme variables, typography, and spacing system. Build hierarchy with layout, type, and contrast before adding ornament. Keep staff workflows calm and scannable; let public pages use more expressive composition when it supports the product.
- Design responsive states deliberately for narrow phones, tablet widths, and desktop. Tables, filters, forms, and dashboards must remain usable without horizontal overflow or tiny controls.
- Keep Persian RTL correct across page direction, alignment, form labels, menus, pagination, icons, and mixed-script text. Directional icons may change direction; logos, exercise imagery, anatomy, and numeric values should not be mirrored.
- Provide clear pending, success, empty, validation, permission, and failure states. Preserve entered values on recoverable form errors and prevent accidental duplicate submissions.
- Use semantic HTML, keyboard-operable controls, visible focus, associated form labels, accessible names, and sufficient contrast. Do not rely on color alone to convey status.
- Prefer small focused components and typed contracts. Extract shared code when it removes genuine duplication or gives a stable interface; avoid abstraction layers that only rename a single use.

<!-- BEGIN:nextjs-agent-rules -->

## Next.js version and documentation

Before writing or changing Next.js code, read the installed `next` version from `package.json` and consult the matching guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the package may not be visible from the repo root). Verify version-sensitive behavior against the official Next.js documentation for that version. Heed deprecation notices and do not rely on memory when docs disagree.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
