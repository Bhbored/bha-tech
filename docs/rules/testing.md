# Testing policy

These rules define verification expectations for BHA Tech. Framework-specific techniques belong in the matching Cursor skills and existing test conventions.

## Requirements

- Bug fixes should include a regression test that reproduces the failure where practical. Features should have tests for their behavior. Do not delete or skip failing tests to make checks pass.
- Prioritize meaningful coverage of critical business logic and user-facing flows. Do not optimize for an arbitrary coverage percentage.
- Use the configured Vitest and Playwright setups. Unit files use `*.test.ts` and browser tests use `*.spec.ts`.
- Add tests for changed behavior rather than duplicating implementation details. Browser tests should use isolated contexts and should not depend on execution order.
- Run proportionate checks for the task and report actual results. Do not claim checks that were not run.

## Repository checks

Use the root npm scripts documented in [VALIDATION.md](../../VALIDATION.md): `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`. Run `npm run test:browser` for navigation, visuals, interaction, accessibility, or responsive changes.

The browser suite starts Vite and uses headless Microsoft Edge by default. `BROWSER_CHANNEL=chrome` selects installed Chrome and `PREVIEW_URL` targets a running site. Artifacts are written under ignored `artifacts/playwright/`.

Follow the validation guide for current coverage and any additional manual scenarios. Its documented results are not evidence that a check was run for the current change. Report unavailable browsers, devices, assistive technology, services, and other limitations.

## User-facing verification

For interface changes, verify relevant routes, states, interactions, themes, viewport sizes, keyboard access, and reduced-motion behavior. For contact-flow work, use a local mock unless live delivery is explicitly in scope and authorized. Do not send real inquiries as test data.

A passing suite does not establish design acceptance. Compare the result with approved design direction and record the evidence and remaining gaps.
