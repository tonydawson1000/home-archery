# Contributing

How changes get to `main`. The rationale is in [ADR-0001](adr/0001-git-workflow.md).

## One-time setup

1. Tools: `git`, `make`, `gh`, and with [pipx](https://pipx.pypa.io): `pipx install pre-commit` and
   `pipx install git-cliff==2.14.2` (the version CI uses).
2. Git identity: use your GitHub no-reply address (GitHub Settings → Emails), because this repo is public.
3. Signed commits:

   ```bash
   ssh-keygen -t ed25519 -C "git-signing" -f ~/.ssh/id_ed25519_signing    # skip if you already have a signing key
   git config --global gpg.format ssh
   git config --global user.signingkey ~/.ssh/id_ed25519_signing.pub
   git config --global commit.gpgsign true
   ```

   Add the public key to GitHub as a **Signing Key** (Settings → SSH and GPG keys).
4. Node 22.17 or later, and Podman for `make app-image`.
5. In the repo: `make hooks` and `make app-install`.

## The flow

```bash
git switch -c feat/score-an-end                    # <type>/<short-desc>
git commit -m "feat(app): add target face"         # each commit message is checked
make lint
make changelog TITLE="feat(app): score an end by tapping the target"
git add CHANGELOG.md && git commit -m "chore(changelog): update"
git push -u origin HEAD
gh pr create --title "feat(app): score an end by tapping the target"
```

After the PR checks pass, **squash merge**. The PR title becomes the one commit on `main`, and the branch is deleted.
If you edit the PR title later, or `main` moves on, update the branch, run `make changelog` again and push.

## Commit and PR title format

```text
<type>(<scope>)[!]: <lowercase imperative subject>
```

| Type | Use for |
|---|---|
| `feat` | New capability |
| `fix` | Corrects wrong behaviour |
| `perf` | Faster or cheaper without changing behaviour |
| `refactor` | Restructure with no behaviour change |
| `docs` | Documentation only |
| `test` | Tests and checks only |
| `build` | Tooling and build: hooks, lock files, container images |
| `ci` | Pull request checks |
| `chore` | Maintenance that fits nowhere else |
| `revert` | Reverting an earlier commit |

| Scope (required) | Area |
|---|---|
| `app` | The mobile app |
| `api` | The server API |
| `db` | Database schema and migrations |
| `deploy` | Container and OKD/OpenShift manifests |
| `scripts` | `scripts/`, `Makefile` |
| `docs`, `adr` | Documentation, decision records |
| `claude` | `CLAUDE.md`, `.claude/` |
| `repo` | Repository-wide files: `.gitignore`, pre-commit config, README |
| `ci` | `.github/` |
| `deps` | Dependency and tool version bumps |
| `changelog` | Changelog regeneration (left out of the changelog itself) |

Adding a type or scope means updating `.pre-commit-config.yaml`, `.github/workflows/pr-checks.yml` and this page together.

Add `!` after the scope for a breaking change: one that loses or stops reading scores already saved, or breaks the API
for an app version already installed on a phone.

## What `main` enforces

The settings are code, in `.github/rulesets/main.json` and `scripts/git-host-settings.sh`.
`make git-host-settings` shows them and `make git-host-settings APPLY=1` applies them.

| Rule | Effect |
|---|---|
| Pull request required, squash merge only | No direct pushes; one commit per PR |
| Required checks: **PR title**, **Changelog** | Conventional title, and `CHANGELOG.md` already includes it |
| Required checks: **App**, **App container** | The app passes lint, type checks, unit tests and phone-size browser tests, and its container runs |
| Signed commits | Unsigned commits are rejected |
| Linear history, no force push, no deletion | History can't be rewritten |
| No bypass | Applies to admins too |

## Never

- `git commit --no-verify`, `--no-gpg-sign`, or force-pushing a shared branch
- Editing `CHANGELOG.md` by hand
- Committing secrets, personal data, or original phone photos (they carry GPS location)
