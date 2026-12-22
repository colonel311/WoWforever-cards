# WoW Forever — Character Cards

**Portfolio:** [Things I've built with Grok Build](docs/grok-build-portfolio.md)

Open-source **single-page app (SPA)** for **World of Warcraft: Forever** character sheets and a **party session guide**. Built with **React**, **TypeScript**, and **Vite**. Data comes from the official **Blizzard Battle.net API** (HTTP API — Blizzard’s web service for game profile data). **MIT licensed.**

There is **no account system** and **no required backend**. For local development you **bring your own OAuth bearer token** (short-lived access credential from Blizzard). An optional **Node proxy** example can hide your **client secret** (the private half of a Battle.net API app) when you deploy.

## Features

- **My Character** — portrait, render, gear (with honest **gear level** = average required level of equipped items), stats, professions, talents, activity, alt tabs, and **Where to go next** suggestions.
- **Party Session Guide** — pinned character + four lookups, compatibility checks (faction hard-fail, missing/not-found hard-fail, level spread warnings), and a concrete session plan when allowed.
- **IndexedDB cache** with visible sync time, manual refresh; respect Blizzard’s guidance to refresh at most about every **30 days** for static profile data.
- **Accessibility** — keyboard tooltips, banners, contrast-oriented dark stone / gold theme.

## Blizzard API

WoW Forever characters are **realmless**. The character **slug** is `{firstname}-{surname}` in lowercase with a hyphen (for example `thrall-sonofdurotan`).

| Setting | Value (US) |
|--------|------------|
| API host | `https://us.api.blizzard.com` |
| Namespace | `profile-forever-us` |
| Locale | `en_US` |

Endpoints used (all `GET`, `Authorization: Bearer <token>`):

- `/profile/wow/character/{slug}`
- `/profile/wow/character/{slug}/equipment`
- `/profile/wow/character/{slug}/professions`
- `/profile/wow/character/{slug}/specializations`
- `/profile/wow/character/{slug}/statistics`
- `/profile/wow/character/{slug}/character-media`
- `/profile/wow/character/{slug}/pvp-summary`
- `/profile/wow/character/{slug}/quests/completed`

**404** usually means the character does not exist in the API, is **below level 10**, or has not **logged out** once after reaching level 10.

Obtain tokens via the [Blizzard Developer Portal](https://develop.battle.net/) using **client credentials** or authorization code flow. **Never commit** `CLIENT_ID` / `CLIENT_SECRET` or tokens.

### Attribution

World of Warcraft, WoW Forever, and Blizzard Entertainment are trademarks of **Blizzard Entertainment, Inc.** This project is **not** affiliated with or endorsed by Blizzard. Profile data is © Blizzard.

## Development

### Prerequisites

- Node.js 20+
- A Battle.net API client (for tokens)

### Setup

```bash
npm install
cp .env.example .env   # optional, for proxy only
```

### Run the app

```bash
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). Expand **Battle.net access token**, paste a bearer token, save, then enter **Firstname Surname**.

Tokens and character lists are stored in **localStorage**; API responses in **IndexedDB**.

### Tests

```bash
npm test
```

Vitest covers slug parsing, gear level / weakest slot logic, suggestion engine, party compatibility, and API mappers (with JSON fixtures).

### Production build

```bash
npm run build
npm run preview
```

Deploy the `dist/` folder to any static host (Netlify, Cloudflare Pages, S3, etc.).

### GitHub Pages (free, personal use — Option B)

This repo includes a **GitHub Actions** workflow (`.github/workflows/pages.yml`) that deploys the built app to Pages on every push to `main`.

**One-time setup (you):**

1. On GitHub: **Settings → Pages → Build and deployment → Source:** choose **GitHub Actions**.
2. Merge the Pages workflow if it is not on `main` yet, or push to `main` to trigger a deploy.
3. Open **https://colonel311.github.io/WoWforever-cards/** (replace `colonel311` if your username differs).

**Using the live site:**

- Expand **Battle.net access token**, paste a token from client credentials (`curl` in [Local development](#local-development-no-proxy) below), save.
- Enter **Firstname Surname** for a level 10+ character.

**CORS note:** Blizzard’s API is meant for server or local tooling. Calls from `github.io` in the browser **may be blocked** by CORS even with a valid token. If that happens, use **`npm run dev` on your machine** (reliable) or add a free proxy later (Option C). The Pages URL still works as a **portfolio demo** of the UI.

```bash
npm run build:pages   # same base path CI uses; output in dist/
```

## Hosting for friends (recommended)

Casual players only enter **character names**. Your **Blizzard API client secret** stays on a tiny **proxy** server; the static site calls that proxy.

### What you need to provide

| Item | Where it goes | Notes |
|------|----------------|-------|
| **Client ID** + **Client Secret** | Proxy host env only | [Blizzard Developer Portal](https://develop.battle.net/access/clients) — never commit or put in GitHub Actions for the static site |
| **Proxy URL** | `VITE_API_BASE` at **build time** | e.g. `https://wowforever-proxy.fly.dev` |
| **Your site origin(s)** | Proxy `ALLOWED_ORIGINS` | e.g. `https://colonel311.github.io` and `http://localhost:5173` for local dev |
| **Static host** | GitHub Pages / Netlify / etc. | Deploy `dist/` from CI or `npm run build` |

You do **not** need to give friends API keys. You do **not** need secrets in the public repo.

### Build the static site

```bash
cp .env.example .env.production.local   # local file, gitignored
# VITE_API_BASE=https://your-proxy-url
npm run build
```

When `VITE_API_BASE` is set, the token UI is hidden. Defaults: **1 hour** between manual refreshes and **8** refreshes per browser per day (`VITE_REFRESH_*`).

### Run the proxy

```bash
export BLIZZARD_CLIENT_ID=...
export BLIZZARD_CLIENT_SECRET=...
export ALLOWED_ORIGINS=https://your-user.github.io,http://localhost:5173
node proxy/server.mjs
```

Deploy the same script to Fly.io, Railway, Render, a VPS, etc. The proxy adds:

- OAuth **client credentials** to Blizzard (server-side)
- **CORS** restricted to `ALLOWED_ORIGINS`
- **Response cache** (~1 hour by default)
- **Per-IP rate limits** and a small daily cap on **force refresh** requests (`X-Force-Refresh`)

### Local development (no proxy)

Leave `VITE_API_BASE` unset, run `npm run dev`, paste a short-lived **access token** from:

```bash
curl -u "CLIENT_ID:CLIENT_SECRET" -d grant_type=client_credentials https://oauth.battle.net/token
```

## Caching and refresh limits

- **IndexedDB** in the browser caches API responses between visits.
- **Refresh** bypasses local cache and asks the network again; it is **rate-limited in the UI** and on the proxy so a public demo does not burn your Blizzard quota.
- Treat profile data as good enough for casual play for up to about **30 days** unless something changed in-game (Blizzard’s usual guidance for profile polling).

## Contributing

Issues and pull requests welcome. Please do not include real tokens or secrets in commits.

## License

MIT — see [LICENSE](LICENSE).