# Git workflow

## Checkout

- Use the existing local checkout for dedicated task branches. Do not create additional Git worktrees for this repository.

## Branches and review

- Shared integration is `dev`. Create or reuse the personal integration branch `abdallah-dev` based on `dev`. Make each coherent change on a descriptive task branch from `abdallah-dev`. Keep implementation off `main`, `dev`, and the personal integration branch.
- Confirm the active branch, base, working tree, and staged and unstaged changes before editing. Reuse an assigned task branch. If the branch is stale or other work overlaps, inspect the delta before deciding how to proceed.
- Integrate verified work into `abdallah-dev` only with explicit authorization. Bourhan reviews that branch, requests corrections where needed, and merges approved work into `dev`. The workflow uses no pull requests.
- Keep unrelated work intact. Resolve conflicts deliberately and verify the resulting behavior. Stop if resolution would overwrite work of uncertain ownership.

## Protected actions

- Obtain explicit authorization for commits, pushes, merges, rebases, deployments, publication, branch deletion, and destructive or history rewriting operations. Approval of a plan or a branch grants none of these permissions.
- Before an authorized commit or push, inspect `git status`, `git diff`, and `git diff --staged`. Stage only approved task files. Keep commits focused and follow the [Cursor commit conventions](../../.cursor/rules/commit-messages.mdc). Draft commit messages only when asked.
- Before authorized integration, confirm the target head, branch delta, and verification for the candidate. Before authorized branch deletion, check for unique work. Protect credentials and private data in diffs, history, and review evidence.
- Report the task branch, verified base where available, changes, checks, and outstanding issues. Treat review readiness and permission to integrate as separate decisions.
