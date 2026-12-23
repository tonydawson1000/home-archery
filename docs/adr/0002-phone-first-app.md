# 0002 A Svelte phone app that scores offline, with a Go API later

- **Status:** Accepted
- **Date:** 2026-12-23
- **Deciders:** Tony Dawson

## Context and problem statement

Scoring happens at the range, often with no signal. The app must run on an Android phone and an iPhone, and be hosted
in containers on OKD/OpenShift.

## Decision outcome

| Area | Decision |
|---|---|
| Phone app | SvelteKit in TypeScript, built to static files and installed from the browser |
| Server | A Go API with PostgreSQL, added later to sync and store sessions. It is never needed to score |
| Containers | Stateless, one image each for the app and the API, so each is deployed and scaled on its own |
| Scoring rules | On the phone, in a module that depends on nothing else |
| What an arrow stores | Its ring and position, never its points. Points are worked out by a scoring system |
| Saving | The browser's local storage, one entry per session, behind a small `SessionStore` interface |
| IDs | Made on the phone, so sending the same session twice will be harmless |
| Archers | Chosen on the phone. Each sees only their own sessions. Real sign-in arrives with the server |

Alternatives considered: C# throughout (Blazor), which is a heavier phone app with more offline code to write, and a
Svelte app with a C# API.

### Consequences

- Good: a shoot can count for 5-zone, 10-zone and later schemes such as the 252, because the arrows are kept.
- Good: local storage finishes each save before the next tap, so quick taps can't lose an arrow.
- Bad: until the server exists, a lost phone or cleared browser data loses its sessions.
- Bad: choosing an archer is a convenience, not security. Anyone with the phone can switch.
- Neutral: local storage holds about 5 MB, which is thousands of ends. Photos will need different storage.
