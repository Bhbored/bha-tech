# Development workflow

## Define the work

- Identify the user outcome, approved scope, affected workspaces, and acceptance criteria. Read the active milestone and the architecture and contracts relevant to the task. Use implementation and tests to establish current behavior.
- Check branch, base, checkout status, and overlapping edits using the [Git rules](git.md). Keep one coherent task on the assigned task branch.
- For defects, reproduce the reported behavior where possible and trace the root cause before fixing it. Record any limits on reproduction.
- Discuss material design, content, architecture, dependency, or behavior decisions and obtain the applicable approval before implementing them. Meaningful public site visual changes require approval of an interactive HTML/CSS/JS prototype.

## Implement

- Use small, reviewable changes and existing workspace boundaries. Check affected consumers when altering a shared contract. Keep generated output synchronized by editing its source and using the existing generator.
- Keep landing page work within public marketing and legal experiences. Preserve workspace boundaries and existing API compatibility. Changes outside the assigned frontend and public website responsibilities require separate authorization.
- Consult the [Cursor skill index](../../.cursor/skills/skill-index.md) for relevant implementation guidance. Keep the established design in [DESIGN.md](../../DESIGN.md) and preserve the original Blender source during the landing page milestone.

## Verify and hand off

- Add focused coverage for changed behavior as appropriate. For a bug fix, exercise the original failure and inspect relevant regressions. Follow [VALIDATION.md](../../VALIDATION.md) and the applicable root npm checks.
- For public UI changes, verify the affected interaction, keyboard access, reduced motion, responsive layouts, and both themes. Run the browser suite where applicable. Report cases or environments that were unavailable.
- Review the complete task diff and overlapping pre-existing changes. Record actual results, limitations, and approved decisions in the active milestone when in scope. Update permanent architecture documentation only when it reflects verified behavior or clearly labels approved future work.
- Hand off the branch, changed files, checks and results, and outstanding work. Follow the separate authorization requirements for integration and release.
