# Company portal

Use **Projects** to record teams, customers, invoices, and each project's finances. Project dashboards remain the place to operate each product. The company dashboard links to active projects.

| Record | What it stores |
| --- | --- |
| Projects and project members | Project name, dashboard link, archive status, and optional developer or support role for each person. |
| Customers and project customers | Customer identity and project-specific contact details, status, notes, and source references. |
| Invoices and transactions | Invoice totals and due dates. Each posted payment creates a revenue entry tied to the invoice. |
| Project overhead | Portions of a company expense assigned to projects for reporting. The original bill is counted once. |
| Audit events | Who made a change, what it affected, and its project and operation when available. |

A project profit approval records an amount owed. Record payouts separately against it. External funding and repayments are recorded separately from revenue. Company percentage defaults still apply to eligible company entries. Project splits use the amounts entered by the admin.

## Switch to a fresh database

1. Keep the old database and take a backup. Create an empty PostgreSQL database for this version. The company portal migration stops if the target already has accounts.
2. Set `DATABASE_URL` to the new database. Run `npm run db:generate` and `npm run db:migrate`.
3. To keep the old sign-ins, set `ACCOUNT_SOURCE_DATABASE_URL` to the legacy database and `INITIAL_ADMIN_EMAIL` to the existing active account you want as admin. Run `npm run db:import-accounts` once. The import copies accounts and password hashes. Sign in again after the switch. Test transactions, old sessions, and financial balances remain in the old database.
4. If you are starting without any old accounts, use `npm run db:bootstrap` instead.
5. Start the app, add the real projects, and confirm the project assignments and finance setup. Open a financial month before posting entries for its dates.

[Authentication](authentication.md) · [Authorization](authorization.md) · [Command reference](../command.md)
