<!-- markdownlint-disable MD041 -- PR template; GitHub supplies the title -->
<!--
PR title = the squash-merge commit on main. It must be a Conventional Commit, e.g.
  feat(app): score an end by tapping the target
See docs/contributing.md for types and scopes.
-->

## What and why

<!-- One or two sentences. Link issues with "Refs: #123". -->

## How it was tested

<!-- Tests added or run, and anything checked by hand. Never paste secrets. -->

## Checklist

- [ ] PR title is a Conventional Commit; `!` added for a breaking change
- [ ] `make changelog TITLE="<pr title>"` run and `CHANGELOG.md` committed
- [ ] `make lint` passes locally
- [ ] No secrets, personal data, or photos with location data
- [ ] Significant decision? ADR added (`docs/adr/`)
