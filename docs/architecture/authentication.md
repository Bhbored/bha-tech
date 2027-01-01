# Portal authentication

Authentication answers **who is signed in?** The public website is open. The finance portal requires a session, and users sign in at `/login`.

## How sign-in works

```mermaid
sequenceDiagram
    participant Browser
    participant API as Express API
    participant DB as PostgreSQL
    Browser->>API: Send email and password
    API->>DB: Find account and profile
    API->>API: Check password and active status
    alt Sign-in succeeds
        API->>DB: Save session token hash and expiry
        API-->>Browser: Set bha_portal cookie
        Browser->>API: Request portal data with cookie
        API->>DB: Look up active session and profile
        API-->>Browser: Return data if permitted
    else Sign-in fails
        API-->>Browser: Return sign-in error
    end
```

| Record | What it holds |
| --- | --- |
| `users` | Sign-in email, password hash, and account status. |
| `profiles` | Display name, role, and profile status. |
| `portal_sessions` | Session token hash, user ID, and expiry. |

Sessions last eight hours. The browser holds the token in an HttpOnly cookie, and Express marks it Secure in production. Signing out deletes that session and clears the cookie. If someone opens the portal without a session, React sends them to sign-in. Protected API routes return `401` when the session is missing or invalid.

Use `npm run db:bootstrap` to create the first admin in a fresh database. After that, the admin can create member accounts from the portal’s Users screen.

[Session routes](../../bha-server/src/routes/session.ts) · [Session checks](../../bha-server/src/services/session.ts) · [Authorization](authorization.md)
