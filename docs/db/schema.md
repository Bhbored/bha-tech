# Database schema

BHA Tech uses PostgreSQL. The local database is named `bha`. This overview describes the application tables defined by the repository migrations.

- [Prisma models](../../bha-server/prisma/schema.prisma)
- [SQL migrations](../../bha-server/prisma/migrations/)
- [Table and column reference](tables.md)

## Relationships

```mermaid
erDiagram
    users ||--o| profiles : has
    users ||--o{ portal_sessions : authenticates
    profiles ||--o| stakeholders : represents
    profiles o|--o{ financial_months : "closes or reopens"
    profiles ||--o{ transactions : creates
    profiles ||--o{ monthly_closings : records
    profiles o|--o{ audit_logs : "acts in"
    financial_months ||--o{ transactions : groups
    financial_months ||--o| monthly_closings : has
    stakeholders o|--o{ transactions : "pays or benefits from"
    transactions ||--o{ expense_allocations : "splits into"
    stakeholders ||--o{ expense_allocations : "is assigned"
    monthly_closings ||--o{ monthly_stakeholder_balances : records
    stakeholders ||--o{ monthly_stakeholder_balances : has
    contact_submissions {
        uuid id PK
    }
```

A financial month has separate optional references to the profiles that closed and reopened it. A transaction has separate optional references to its payer and beneficiary. Contact submissions have no foreign keys. [Company portal records](../architecture/company-portal.md) adds project, customer, invoice, and allocation relationships. Prisma tracks migration history separately in `_prisma_migrations`.

## Enums

| Enum | Values | Column |
| --- | --- | --- |
| `AppRole` | `admin`, `member` | `profiles.role` |
| `MonthStatus` | `open`, `closed` | `financial_months.status` |
| `TransactionStatus` | `draft`, `confirmed`, `cancelled` | `transactions.status` |
| `TransactionType` | `expense`, `capital_contribution`, `reimbursement`, `withdrawal`, `settlement`, `income`, `adjustment`, `project_distribution`, `project_payout`, `funding_repayment` | `transactions.transaction_type` |

## Unique keys and indexes

| Table | Columns | Purpose |
| --- | --- | --- |
| `users` | `email` | One account per email. |
| `stakeholders` | `profile_id` | At most one stakeholder per profile. |
| `financial_months` | `year`, `month` | One period per calendar month. |
| `expense_allocations` | `transaction_id`, `stakeholder_id` | One allocation per stakeholder per transaction. |
| `monthly_closings` | `financial_month_id` | At most one closing per period. |
| `monthly_stakeholder_balances` | `monthly_closing_id`, `stakeholder_id`, `currency_code` | One balance per stakeholder and currency in each closing. |
| `portal_sessions` | `user_id` and `expires_at` | Separate indexes for account lookups and expired-session cleanup. |

## Deletion and closing rules

- Database cascades remove a user’s profile and sessions, a transaction’s allocations, a financial month’s closing, and a closing’s balances when the respective parent is physically deleted. Restrictive foreign keys can prevent the parent deletion.
- Optional profile and stakeholder references use `ON DELETE SET NULL`. Required references without cascading use `ON DELETE RESTRICT`.
- The finance API soft-deletes transactions by setting `deleted_at`. Closing calculations use confirmed transactions with no deletion timestamp. Currency validation currently accepts USD.
