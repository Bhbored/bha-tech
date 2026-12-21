# UI and UX rules

Apply these rules to public marketing and legal pages.

## Design direction and language

- Consult the [Landing Page Design Architecture](../architecture/landing-page-design.md) before public frontend design work. It documents the implemented identity, tokens, layout and interaction patterns.
- Read [DESIGN.md](../../DESIGN.md) for legacy artwork details during Phase 8 consolidation. Preserve the established brand and design language unless a change is approved.
- English is the current baseline. Arabic localization and RTL are a later milestone phase. Do not introduce unapproved language or directionality behavior.
- Use verified company and product facts. Shabakat is an actual product. Shiftline and Parcelway are illustrative examples, not announced products.

## Layout and visual consistency

- Reuse established components, styles, tokens, and interaction patterns. Keep spacing, typography, color, and behavior consistent with the applicable design direction.
- Design responsive layouts for small screens through desktop. Preserve content hierarchy and usable controls at supported sizes.
- Prioritize readability, clear navigation, and reduced cognitive load. Avoid visual effects that distract from content or interfere with task completion.

## Interaction and accessibility

- Provide clear labels, validation messages, and feedback. Handle relevant loading, empty, success, unavailable, and error states.
- Preserve keyboard access, visible focus, reduced-motion preferences, both themes, and semantic structure.
- Follow relevant repository skills for implementation details and use `VALIDATION.md` for the existing browser and accessibility checks.
- Keep presentation separate from domain and business logic. Reuse UI components when reuse is established.

## Design approval

Meaningful public website visual changes require an interactive HTML/CSS/JS prototype and approval before implementation. Follow the active milestone for scope and acceptance criteria. Routine work within approved visual direction does not need a new prototype.
