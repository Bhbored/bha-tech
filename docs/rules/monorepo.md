# Workspace rules

BHA Tech has three npm workspaces. Keep each workspace responsible for its established role.

- `bha-app` owns the Vite and React public site, legal routes, and authenticated finance portal.
- `bha-shared` owns shared API interfaces, types, constants, framework-independent utilities, and its explicit reusable component entry point.
- `bha-server` owns Express routes, authentication, finance services, Prisma repositories, and PostgreSQL migrations.

Respect workspace ownership and dependency direction. Avoid circular or unnecessary dependencies. Reuse shared code when ownership and actual reuse justify it. Do not move functionality or create workspaces without approval.

Keep cross-workspace changes small and coordinated. Preserve public exports and existing API compatibility. Update dependent workspaces when a shared frontend contract changes and verify each affected workspace. Keep dependencies and the lockfile at repository root. Changes to backend, authentication, database schemas, or infrastructure are outside the assigned frontend and public website responsibilities and require separate authorization. Follow [Coding standards](coding-standards.md) and [TypeScript rules](typeScript-rules.md).
