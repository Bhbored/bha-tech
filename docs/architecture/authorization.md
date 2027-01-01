# Portal authorization

A sign-in account, a financial stake, and a project assignment are separate. Someone can be a stakeholder, develop on one project, and handle customer support on another.

```mermaid
flowchart TD
    A[Signed-in account] --> B{Admin?}
    B -->|Yes| C[Manage company portal]
    B -->|No| D{Financial stakeholder?}
    D -->|Yes| E[Summaries and own financial details]
    B -->|No| F{Assigned project role?}
    F -->|Developer| G[View assigned project]
    F -->|Customer support| H[Manage assigned project customers]
```

There is one admin. The Users screen transfers that access to another active account. Members can access assigned projects, and stakeholders can view company and project financial summaries and their own balances and entries. Only the admin edits finance, manages assignments, closes months, or reads audit history. Express enforces these rules even when a request bypasses the portal UI.

[Authentication](authentication.md) ? [Company portal and database setup](company-portal.md)
