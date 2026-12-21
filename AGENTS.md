# BHA Tech agent instructions

Use this file as the repository rule index. Follow applicable user instructions and approved company decisions first. Then follow the relevant project and milestone sources and the rule modules below. Inspect implementation and tests to establish current behavior. Report conflicts rather than silently changing requirements.

## Start here

Read [Project context](docs/rules/project.md) and [Core behavior](docs/rules/core-behavior.md). Before editing, read [Development workflow](docs/rules/development-workflow.md), [Safety](docs/rules/safety.md), and [Git](docs/rules/git.md). The landing page milestone is [01 Landing Page Enhancement](docs/development-milestones/01-landing-page-enhancement.md). Public frontend design work must also consult the [Landing Page Design Architecture](docs/architecture/landing-page-design.md) for the implemented visual system and interaction patterns.

## Task routing

| Task | Read these additional modules |
|---|---|
| Bug fix | [Coding standards](docs/rules/coding-standards.md), [TypeScript rules](docs/rules/typeScript-rules.md) when applicable, [Testing](docs/rules/testing.md) |
| Feature or refactor | [Design decisions](docs/rules/design-decisions.md), [Coding standards](docs/rules/coding-standards.md), [TypeScript rules](docs/rules/typeScript-rules.md) when applicable, [Testing](docs/rules/testing.md) |
| Documentation | [Documentation](docs/rules/documentation.md) |
| Public website or UI/UX | [UI and UX](docs/rules/ui-ux.md), [Design decisions](docs/rules/design-decisions.md), [Coding standards](docs/rules/coding-standards.md) and [TypeScript rules](docs/rules/typeScript-rules.md) when implementation is involved, [Testing](docs/rules/testing.md) |
| Workspace or shared frontend code | [Workspace rules](docs/rules/monorepo.md), [Coding standards](docs/rules/coding-standards.md), [TypeScript rules](docs/rules/typeScript-rules.md), [Testing](docs/rules/testing.md) |

Consult `.cursor/skills/skill-index.md` before using project skills and load only relevant entries. Keep detailed conventions in their source modules and technology-specific guidance in the skills.

## Rule priority

1. Explicit user instructions and authorization.
2. Approved company decisions and authoritative current project documentation.
3. Applicable rule modules and active milestone.
4. Implementation, tests, and established repository contracts for current behavior.
5. Existing patterns, relevant skills, and general guidance.

Approved later decisions supersede older plans. Plans and proposed changes do not prove implementation or grant permission for protected actions.
