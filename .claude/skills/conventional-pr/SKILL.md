---
name: conventional-pr
description: Commit work and open or update a pull request following this repo's Git workflow. Use when the user asks to commit, open a PR, or ship changes. Never merges.
---

# Conventional commit + PR

Rules: `docs/contributing.md`. Only commit or push when the user asked.

1. **Branch:** if on `main`, `git switch -c <type>/<short-desc>`.
2. **Review the diff:** no secrets, personal data or photos with location data.
3. **Pick the PR title:** `type(scope)[!]: lowercase imperative subject`. It becomes the commit on `main`.
4. **Gates:** `make lint`. Never `--no-verify`.
5. **Commit:** small, signed, conventional commits.
6. **Changelog:** `make changelog TITLE="<pr title>"`, then commit with `chore(changelog): update`.
7. **Push and PR:** `git push -u origin HEAD`, then open the PR with that exact title and fill in the template.
8. **Checks:** if **Changelog** fails after a title edit or an update from `main`, repeat step 6 and push.
9. **Never merge.** Tell the user it is ready to squash merge.
