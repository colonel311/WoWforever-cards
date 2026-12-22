# WoW Forever — Character Cards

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

## Optional API proxy

The browser cannot safely hold a **client secret**. For production, run the included proxy so only the server talks to Blizzard:

```bash
export BLIZZARD_CLIENT_ID=...
export BLIZZARD_CLIENT_SECRET=...
node proxy/server.mjs
```

Set in `.env` for the Vite build:

```bash
VITE_API_BASE=http://localhost:8787
```

Or configure your host to reverse-proxy `/profile/*` to the proxy. The SPA still needs *some* way to authenticate; the sample proxy uses server-side client credentials only (no user login in this app).

## Caching policy

Cached Blizzard responses are keyed in IndexedDB. Use **Refresh** for manual updates. For compliance with Blizzard’s typical profile refresh expectations, avoid hammering the API; the README recommends treating character data as valid for up to **30 days** unless the player knows something changed in-game.

## Contributing

Issues and pull requests welcome. Please do not include real tokens or secrets in commits.

## License

MIT — see [LICENSE](LICENSE).