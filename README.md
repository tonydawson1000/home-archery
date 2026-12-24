# home-archery

Offline-first mobile app for scoring and tracking archery sessions, with badges and friendly competition.
Self-hosted on OKD/OpenShift.

## What works today

Choose your archer, range and distance, tap the target where each arrow landed, and see your end and session totals. It all runs on the
phone, so it works in flight mode, and every arrow is saved as you tap it.

- Starts at Aequus, outdoors. Add other ranges, indoor or outdoor, on the phone.
- Standard recurve distances in yards and metres, or type your own. The usual scoring for the distance is picked for you.
- Six arrows per end, as many ends as you like, with undo.
- 5-zone scoring (yards) or 10-zone (metres). Switching rescores the same arrows.
- Finished sessions keep a scorecard.
- Each archer sees only their own sessions, on their own phone or a shared one.

Sessions stay on the phone they were scored on until the server arrives.

## Run it

```bash
make app-install
make app-dev
```

| Command | What it does |
|---|---|
| `make app-check` | Lint, type checks and unit tests |
| `make app-e2e` | Tests the built app at phone size in Chrome, including offline |
| `make app-image` | Builds the container image |

To try the container:

```bash
podman run --rm -p 8080:8080 home-archery-app
```

## Put it on a phone

Phones only allow offline apps over **HTTPS with a certificate they trust**, so serve the container behind an
OpenShift Route with TLS. Then open the address and add it to the home screen **before** you start scoring:

- **iPhone:** Safari, Share, Add to Home Screen. Open it from there each time: the home screen app and Safari
  keep separate data, and Safari can clear a website's data after a week without a visit.
- **Android:** Chrome, menu, Add to home screen.

Open it once with a signal, and it will start without one from then on.

### Trial copy

`main` is published to <https://tonydawson1000.github.io/home-archery/> by `.github/workflows/pages.yml` until the app has
its own server. Anyone can open that page, but nobody can see your scores: they stay on your phone. They also stay with that
address, so they won't follow you to the self-hosted app.

It needs **Settings, Pages, Source** set to **GitHub Actions** once. To test the app as it runs there, use
`BASE_PATH=/home-archery make app-e2e`.

To try it at home first, open the container's plain `http://` address on the same Wi-Fi. Scoring works, but the app needs
the network to start, and those scores stay with that address, so treat them as throwaway.

## How it is laid out

```text
app/src/lib/scoring/     Target face and scoring rules. No other module's code is used here
app/src/lib/ranges/      Ranges, standard distances, and the usual scoring for each
app/src/lib/sessions/    Ends, arrows, undo, finishing, and who is scoring
app/src/lib/storage/     Saving on the phone
app/src/lib/components/  Target, score chips, dialogs
app/src/routes/          Screens
app/src/service-worker/  Keeps the app itself on the phone
```

See [docs/contributing.md](docs/contributing.md) for how changes are made and [docs/adr](docs/adr) for decisions.
