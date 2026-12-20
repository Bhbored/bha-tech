# TypeScript rules

These rules cover repository-level TypeScript requirements. Language techniques belong in relevant Cursor skills.

## Repository rules

- Preserve strict TypeScript checking and resolve type errors rather than suppressing them without a documented reason.
- Keep types close to the code that owns them. Shared types have one source of truth in `bha-shared` when multiple workspaces consume them.
- Do not manually duplicate shared frontend API types across workspaces. Preserve existing API compatibility. Database schema changes are outside the assigned responsibility and require separate authorization.
- Do not edit generated types directly. Change the authoritative input and use its existing generation workflow.
- Prefer precise types over broad casts. Keep runtime validation at trust boundaries because TypeScript types do not validate external input.
- Preserve the public exports and compatibility expected by workspace consumers. Verify affected workspaces after shared type changes.
