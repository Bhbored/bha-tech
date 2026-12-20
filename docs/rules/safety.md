# Safety

## Scope and repository protection

- Inspect overlapping edits before changing files. Preserve unrelated work and limit changes to the approved task.
- Get explicit approval for destructive or irreversible operations. Treat bulk renames, large refactors, and schema rewrites as high risk. Pause if material scope or ownership conflicts cannot be resolved from current instructions.
- Follow [Git](git.md) for protected operations. Never reset, overwrite, or delete uncommitted work to make a tree appear clean.

## Architecture and data

- Obtain approval for material architecture, contract, dependency, or behavior changes. Use established generators and edit their inputs. Generated files are derived outputs.
- Preserve workspace boundaries and existing API compatibility. Changes outside public marketing and legal frontend responsibilities require separate authorization.

## Credentials and external systems

- Keep credentials, private data, and production endpoints out of source, commits, logs, screenshots, and public previews. Report exposure without quoting sensitive values.
- Obtain authorization before accessing production systems or changing external resources. Review the forwarded paths and API proxy before sharing a Cloudflare Quick Tunnel, since its URL is public.
