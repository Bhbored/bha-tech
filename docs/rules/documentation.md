# Documentation standards

Document information that developers and future contributors cannot reliably infer from code. Keep it accurate, scoped, and connected to the source it describes.

## What to document

Document public contracts, architecture and design decisions, non-obvious business rules, shared libraries and utilities, source-of-truth boundaries, setup and development workflows, and meaningful changes to configuration or user-facing behavior.

## Project documentation

Update project documentation when repository truth changes. Depending on scope, this may include `README.md`, architecture documents, `VALIDATION.md`, and the active milestone. Current behavior documentation must match implementation. Milestones and approved target designs may describe future behavior when their status is clear. Report conflicts instead of silently replacing approved requirements with implementation behavior.

Use the document that owns the subject and link to it from other documents. Avoid duplicate copies of the same rules. Generated artifacts are never the primary documentation source. Update documentation when public interfaces, workflows, configuration, build behavior, or user-facing behavior change, and include migration guidance when readers need it.

## Comments and style

- Keep comments rare and valuable. Explain intent, constraints, assumptions, or edge cases that names, types, and tests do not communicate.
- Update or remove comments when their underlying behavior changes.
- Write in clear, concise English. Use headings and short sections. Add concrete examples for complex workflows.
- Keep documentation near the code or artifact it describes. Remove obsolete material through an authorized, scoped change.

Prefer self-documenting code over prose that restates implementation. Keep future design documentation distinct from verified behavior and preserve the original `DESIGN.md` until its approved replacement is implemented and verified.
