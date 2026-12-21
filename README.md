# BHA Tech

One npm workspace for the public website, internal finance portal, and Express API.

| Workspace | Responsibility |
| --- | --- |
| bha-app | Vite and React. Public pages, React Router, and the authenticated finance portal with TanStack Query. |
| bha-shared | Shared API interfaces, type aliases, constants, and utilities. Reusable React components use the separate `bha-shared/components` entry point. |
| bha-server | Express routes, authentication and role checks, finance services, Prisma repositories, and PostgreSQL migrations. |

## Start locally

Use Node.js 24, npm, and PostgreSQL. Run commands from the repository root.

1. Start PostgreSQL and create a database called bha. The default connection is postgresql://postgres:postgres@localhost:5432/bha?schema=public. Set DATABASE_URL in the root .env if your local PostgreSQL credentials differ.
2. Run npm ci, npm run db:generate, and npm run db:migrate.
3. To create the initial cofounder in a fresh database, copy .env.example to .env, fill in BOOTSTRAP_EMAIL, BOOTSTRAP_NAME, and BOOTSTRAP_PASSWORD, and run npm run db:bootstrap. Remove BOOTSTRAP_PASSWORD after setup.
4. Run npm run dev and open http://127.0.0.1:5173. The portal sign-in is at /login and the guarded finance area is at /portal.

Vite proxies /api to the Express server on port 4300. npm run dev:app and npm run dev:server start the processes individually. The public contact form uses VITE_API_BASE_URL when configured.

For a temporary frontend design preview, install `cloudflared` and run `npm run dev:tunnel`. The command starts a Cloudflare Quick Tunnel and Vite, then prints the generated HTTPS preview URL. The hostname is authorized for that run only; no tracked configuration changes are needed when it changes. Stop both managed processes with Ctrl+C. The Quick Tunnel URL is public to anyone who has it.

Tunnel mode disables Vite’s local `/api` proxy. The public URL still serves the Vite dev app, including client routes such as `/login` and `/portal`, frontend modules, and development assets. Vite limits file access to the app, shared workspace, and dependencies, and applies its standard sensitive file deny rules. Values exposed to browser code, including `VITE_*` variables and any configured external API URL, can still be visible or used by visitors. Use a checkout and environment suitable for sharing. A preview containing only the public marketing pages would require a separate entry point or build.

The runner holds the loopback port from startup until cloudflared exits. The tunnel defaults to port 5174 so normal development can run alongside it on port 5173. To use another free port, run `BHA_TUNNEL_PORT=5175 npm run dev:tunnel`. Keep `cloudflared` on PATH and check its connection logs if the URL fails. Stop older manually started tunnels separately, since they may still forward to a Vite instance with the API proxy enabled.

## Development and repository instructions

Read [AGENTS.md](AGENTS.md) for the central repository instruction index and task routing. Detailed engineering and Git rules are in [docs/rules](docs/rules/). [Cursor repository rules](.cursor/rules/repository.mdc) contains concise editor conventions. Use the [public website validation guide](VALIDATION.md) for existing verification coverage.

Global `dev` is a shared integration branch; developers must not implement directly on it. Abdallah's personal integration branch is `abdallah-dev`. Create a dedicated task branch from `abdallah-dev` for each change, then verify locally. Bourhan reviews the integrated personal branch and requests changes or approves integration into global `dev`. Pull requests are not required; commits, pushes, merges and deployments require explicit authorization.

The active public-site milestone is [Landing Page Enhancement](docs/development-milestones/01-landing-page-enhancement.md). Consult the [Landing Page Design Architecture](docs/architecture/landing-page-design.md) before public frontend design work. [DESIGN.md](DESIGN.md) remains available until final Phase 8 consolidation.

## Database documentation

- [Schema, relationships, and constraints](docs/db/schema.md)
- [Tables and column definitions](docs/db/tables.md)

## Production

Run npm run build, then npm start. Express serves the built React app from bha-app/dist and handles direct visits to public and portal routes. Set NODE_ENV=production, DATABASE_URL, and PORTAL_ORIGIN to your deployment values, and serve the site over HTTPS for secure session cookies.

The initial Prisma migrations match the old Next.js app. Check the migration history on a database copy before migrating an existing deployment. Existing accounts keep their password hashes and roles, and users sign in again to create a session.

## Verification

Run npm run lint, npm run typecheck, npm test, npm run test:browser, and npm run build. Playwright uses Edge by default. Set BROWSER_CHANNEL=chrome for Chrome or PREVIEW_URL to check another running instance.

For the API integration test, set DATABASE_URL and TEST_DATABASE_URL to a fresh PostgreSQL schema named portal_test_*. Run npm run db:migrate, then npm run test:integration. The test writes fixture data.
