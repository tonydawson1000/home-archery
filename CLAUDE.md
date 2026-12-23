# home-archery

Offline-first mobile app for scoring archery sessions. Public repo. SvelteKit phone app in `app/`; a Go API and PostgreSQL come later (ADR-0002).

- Never commit to `main`. Branch as `<type>/<short-desc>`. Commit or push only when asked.
- Commit messages and PR titles are Conventional Commits with a required scope: see `docs/contributing.md`.
- Commits are SSH-signed. Never use `--no-verify`, `--no-gpg-sign` or force-push.
- Before opening or updating a PR, use the `conventional-pr` skill. Never merge.
- Never commit secrets, personal data or original phone photos (they carry GPS location).
- The app must work fully offline: scoring never waits for a server. Run `make app-check` and `make app-e2e` after changing it.
- Store an arrow's ring and position, never its points. Scoring rules live in `app/src/lib/scoring/` and import nothing else.
- A significant decision needs an ADR in `docs/adr/`.
