# Production hosting

Use one HTTPS domain for the website, portal, and API. Express serves all three. Your host needs Node.js 24 or newer and PostgreSQL.

## Set these on the host

| Setting | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Your production PostgreSQL connection string |
| `PORTAL_ORIGIN` | Your HTTPS domain, without a trailing slash |
| `HOST` | `0.0.0.0` for a container or managed host. Use `127.0.0.1` behind a proxy on the same machine. |
| `PORT` | The port assigned by the host. The default is `4300`. |
| `WEBSITE_ORIGINS` | Leave empty when the website and API share a domain. |
| `VITE_API_BASE_URL` | Leave empty until the inquiry endpoint is ready. |

Put these values in the host’s environment settings or the root `.env`. Keep the database credentials out of Git.

## Deploy

Run from the repository root.

```sh
npm ci --include=dev
npm run db:generate
npm run build
npm run db:migrate
npm start
```

If you’re reusing a database, back it up and test the migration on a copy first. For a fresh database, set the three `BOOTSTRAP_` values from `.env.example`, run `npm run db:bootstrap` once, then remove them.

## Before going live

- Open the homepage, check that `/api/health` returns 200, and try signing in at `/login`.
- Confirm the email and WhatsApp links. The inquiry form still needs a backend endpoint.
- Approve the legal drafts and update the social preview image URLs in [index.html](../../bha-app/index.html) to use your live domain before the final build.
