This application is the repository's NestJS API. Follow the root `AGENTS.md` and the API conventions in `docs/`.

## NestJS documentation requirement

Before implementing or changing NestJS APIs, modules, controllers, providers, guards, pipes, interceptors, lifecycle behavior, or framework configuration:

1. Read the installed `@nestjs/core` and related `@nestjs/*` versions from `package.json`, confirming the lockfile when needed.
2. Consult the official NestJS docs at https://docs.nestjs.com/ for the specific API being used. Check that the guidance matches the installed major version; do not rely on memory alone.
3. Read the project's existing module and adjacent tests, plus relevant sections of `docs/ARCHITECTURE.md`, `docs/API_CONVENTIONS.md`, and `docs/SECURITY.md`.
4. If official guidance for the installed version is unavailable or ambiguous, do not guess at framework behavior. State the documentation gap and continue only with work that does not depend on it.

## API implementation conventions

- Use Nest modules, controllers, providers, dependency injection, pipes, and guards. Keep controllers thin and do not add standalone Express routing.
- Validate external input at boundaries. Enforce authentication, ownership, staff role, phone verification, and entitlement rules on the server as applicable.
- Keep domain rules separate from persistence and provider code. Use Prisma through existing repository/service boundaries and preserve the API envelope and error conventions.
- Treat AI output as untrusted; validate structure and domain constraints before any persistence. Never trust model-supplied identity or authorization.
- Do not expose secrets or log credentials, tokens, health data, or full request bodies.
