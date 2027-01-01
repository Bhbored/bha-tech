# Portal authorization

Authorization answers **what can this signed-in person do?** Each account has one role in `profiles.role`. A linked `stakeholders` record represents the person’s financial stake. A cofounder can have a stakeholder record while keeping the cofounder role.

```mermaid
flowchart TD
    A[Portal API request] --> B{Valid session?}
    B -->|No| C[401 Sign in]
    B -->|Yes| D[Read the account role]
    D --> E{Role and record allow the action?}
    E -->|Yes| F[Run the action]
    E -->|No| G[403 Access denied]
```

## Current permissions

| Action | Cofounder | Stakeholder | Employee |
| --- | --- | --- | --- |
| Create portal accounts and assign roles | Yes | No | No |
| Manage stakeholder records and open, close, or reopen months | Yes | No | No |
| View transactions | All | Records linked to them or created by them | All |
| Add transactions | Yes | API allows a capital contribution for their own stakeholder record. The current form is hidden for this role. | Yes |
| Edit or delete transactions | Any transaction in an open month | No | Own transactions in an open month |
| View audit log | Yes | No | Yes |

The employee role exists in code. Your team currently uses cofounders and stakeholders.

React hides controls based on role. Express applies the API rules. The monthly preview and monthly balance endpoints currently require sign-in and are available to all signed-in roles.

## Before adding CRM features

Keep the existing accounts and roles for the first CRM workflow. Decide which roles can view leads, edit them, and see customer details. Apply those decisions to each new API endpoint and reflect them in the UI.

[Role helpers](../../bha-server/src/domain/roles.ts) · [Transaction rules](../../bha-server/src/services/transaction.ts) · [Authentication](authentication.md)
