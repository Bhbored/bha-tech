# Coding standards

## Organization

- Prefer simple, readable implementations that follow existing patterns. Keep functions and modules focused. Introduce abstractions when they remove real duplication or materially improve clarity. Avoid speculative abstractions and premature optimization.
- Keep React source under `bha-app/src/app` and styles under `bha-app/src/styles`. Keep feature code with its feature. Move components into shared code when another feature or the shell needs them.
- Keep shared frontend types, API interfaces, constants, and framework independent utilities in `bha-shared`. Use its separate components entry point for reusable React components. Preserve existing API compatibility. Backend, authentication, persistence, and infrastructure changes are outside this task responsibility and require separate authorization. Avoid circular dependencies and verify affected frontend consumers after shared changes.
- Remove obsolete code only within approved scope. Write comments for intent, constraints, or non-obvious behavior. Preserve useful rationale and safety warnings.

## Names and types

- Use two spaces, TypeScript for application logic, PascalCase for React components, and camelCase for functions and data. Choose names that describe purpose and follow established domain vocabulary.
- Preserve strict TypeScript checks. Keep types near their owners and reuse shared types across workspaces. Update generator inputs and regenerate derived types instead of editing them by hand.

## Errors and dependencies

- Reject invalid state at the appropriate boundary. Handle expected errors in the owning layer and retain useful context without exposing sensitive values. Avoid silently swallowing failures.
- Prefer existing dependencies and established React, GSAP, Three.js, and CSS patterns. Justify dependency changes and follow the approval boundary in [Safety](safety.md). Preserve npm workspace ownership and the root lockfile.
