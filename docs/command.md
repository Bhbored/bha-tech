# npm commands

Run these commands from the repository root.

## Install and run

| Command | What it does |
| --- | --- |
| `npm ci` | Installs dependencies for all workspaces from the root lockfile. |
| `npm run dev` | Starts the Vite website and Express API together. |
| `npm run dev:app` | Starts only the Vite website, normally at `http://127.0.0.1:5173`. |
| `npm run dev:server` | Starts only the Express API in watch mode, normally on port 4300. |
| `npm run build` | Type-checks all workspaces and builds the website into `bha-app/dist`. |
| `npm run preview` | Previews the built website locally with Vite. |
| `npm start` | Starts Express without watch mode. It also serves the website and portal if the frontend has been built. |

## Check and test

| Command | What it does |
| --- | --- |
| `npm run lint` | Checks the repository with ESLint. |
| `npm run typecheck` | Checks TypeScript in all three workspaces. |
| `npm test` | Runs the frontend unit tests with Vitest. |
| `npm run test:browser` | Runs the Playwright browser tests. |
| `npm run test:integration` | Runs the portal API integration tests. Use a dedicated test database schema because the tests write fixture data. |
| `npm run test:cors -w bha-server` | Tests the API’s allowed origins and preflight requests. |

## Database

| Command | What it does |
| --- | --- |
| `npm run db:generate` | Generates the Prisma client from the schema. |
| `npm run db:migrate` | Applies pending migrations to the database configured for the server. |
| `npm run db:import-accounts` | Copies legacy login accounts to an empty migrated database and selects one admin. |
| `npm run db:bootstrap` | Creates the first admin account using the `BOOTSTRAP_` settings. Run it only if the database has no admin. |
