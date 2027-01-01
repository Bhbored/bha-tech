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
3. To create the initial admin in a fresh database, copy .env.example to .env, fill in BOOTSTRAP_EMAIL, BOOTSTRAP_NAME, and BOOTSTRAP_PASSWORD, and run npm run db:bootstrap. Remove BOOTSTRAP_PASSWORD after setup.
4. Run npm run dev and open http://127.0.0.1:5173. The portal sign-in is at /login and the guarded finance area is at /portal.

Vite proxies /api to the Express server on port 4300. npm run dev:app and npm run dev:server start the processes individually. The public contact form uses VITE_API_BASE_URL when configured.

If the public website and API run on different origins, set `WEBSITE_ORIGINS` in the root `.env` to a comma-separated list of exact website origins. For example, use `http://localhost:5173` for direct cross-origin requests from Vite. Omit paths and trailing slashes. An empty value allows no cross-origin browser access. Same-origin hosting and the Vite proxy need no CORS configuration. Portal session and write-origin rules still apply.

For a temporary frontend preview, point `cloudflared tunnel --url http://127.0.0.1:4173` at a local static server serving `bha-app/dist`. The tunnel URL is public. Use a static origin without an API proxy.

## Development and repository instructions

See the [npm command reference](docs/command.md) for development, test, database, and workspace scripts.

Read [AGENTS.md](AGENTS.md) for project references, [Cursor repository conventions](.cursor/rules/repository.mdc) for editor guidance, and the [public website validation guide](VALIDATION.md) for existing verification coverage.

See [portal authentication](docs/architecture/authentication.md) and [portal authorization](docs/architecture/authorization.md) for sign-in and role permissions.

Open public-site tasks are tracked in [Landing Page Follow-up](docs/development-milestones/01-landing-page-enhancement.md). Consult the [Landing Page Design Architecture](docs/architecture/landing-page-design.md) before public frontend design work. [DESIGN.md](DESIGN.md) provides additional design context.

## Database documentation

- [Schema, relationships, and constraints](docs/db/schema.md)
- [Tables and column definitions](docs/db/tables.md)

## Production

See the [company portal cutover guide](docs/architecture/company-portal.md) before moving the portal to a fresh database.

See the [production hosting guide](docs/architecture/production-hosting.md) for deployment settings, database setup, and post-deployment checks.

## Verification

Run npm run lint, npm run typecheck, npm test, npm run test:browser, and npm run build. Playwright uses Edge by default. Set BROWSER_CHANNEL=chrome for Chrome or PREVIEW_URL to check another running instance.

For the API integration test, set DATABASE_URL and TEST_DATABASE_URL to a fresh PostgreSQL schema named portal_test_*. Run npm run db:migrate, then npm run test:integration. The test writes fixture data.
