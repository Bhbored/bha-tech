# Design and architecture decisions

Apply these rules when a change affects architecture, workspace boundaries, system design, or long-term maintainability.

## Design principles

- Follow documented architecture and approved milestone decisions before introducing patterns.
- Prefer simple designs over flexibility for hypothetical needs. Keep responsibilities separated across `bha-app`, `bha-shared`, and `bha-server`.
- Introduce abstractions when they remove real duplication or clearly improve correctness and maintainability.
- Preserve public interfaces as small, stable, and intentional. Avoid hidden coupling between unrelated features.
- Prefer incremental evolution. Optimize after measuring a real performance concern.

## BHA Tech boundaries

- `bha-app` owns the Vite and React experiences, including public marketing and legal routes and the authenticated finance portal.
- `bha-shared` owns shared types, APIs, constants, framework-independent utilities, and explicitly exported reusable components.
- Preserve workspace ownership, TypeScript, React, GSAP, Three.js, CSS, and existing API compatibility. Changes outside the assigned frontend and public website responsibilities require separate authorization.
- Treat the milestone as scope and decision evidence, not proof of implementation.

## Approval boundaries

Discuss and obtain approval before material changes to architecture, workspace or folder structure, module boundaries, public APIs, dependencies, or product behavior. Meaningful public website visual changes require an interactive HTML/CSS/JS prototype and approval.

Routine implementation within approved architecture and behavior can proceed directly. Record decisions and verification in the active milestone when they affect its scope or acceptance. Do not turn speculative future needs into present requirements.
