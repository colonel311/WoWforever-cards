# WoW Forever — Character Cards

**Portfolio:** [Things I've built with Grok Build](docs/grok-build-portfolio.md)

Open-source **single-page app (SPA)** for **World of Warcraft: Forever** character sheets and a **party session guide**. Built with **React**, **TypeScript**, and **Vite**. Data comes from the official **Blizzard Battle.net API** (HTTP API — Blizzard’s web service for game profile data). **MIT licensed.**

Designed as a **downloadable / self-hosted** app: you run a tiny **proxy** with your Battle.net **Client ID + Secret**; **visitors only type character names** — no Battle.net login, no API keys in the browser. The public **GitHub Pages** site is a **UI demo** with sample data ([details below](#github-pages-portfolio-demo)).

## Features

- **My Character** — portrait, render, gear (with honest **gear level** = average required level of equipped items), stats, professions, talents, activity, alt tabs, and **Where to go next** suggestions.
- **Party Session Guide** — pinned character + four lookups, compatibility checks (faction hard-fail, missing/not-found hard-fail, level spread warnings), and a concrete session plan when allowed.
- **IndexedDB cache** with visible sync time, manual refresh; respect Blizzard’s guidance to refresh at most about every **30 days** for static profile data.
- **Accessibility** — keyboard tooltips, banners, contrast-oriented dark stone / gold theme.

## Blizzard API

WoW Forever characters are **realmless**. The character **slug** is `{name}-{surname}` in lowercase with hyphens (for example `daxan-windfury`; a multi-word given name becomes `mary-jane-smith`). Retail realm paths (`/profile/wow/character/{realm}/{name}`) always **404** on Forever.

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

**404** on the character summary usually means wrong **slug**, wrong **region/namespace**, the character is **below level 10**, or has not **logged out** once after reaching level 10. Blizzard may return **404 without a token** even when the real problem is missing auth — always send `Authorization: Bearer`.

Obtain tokens via the [Blizzard Developer Portal](https://develop.battle.net/) using **client credentials** (redirect URL not required). **Never commit** `CLIENT_ID` / `CLIENT_SECRET` or tokens.

Use the **Forever region** dropdown when running with live API (local or proxy). Build-time `VITE_BLIZZARD_REGION=eu` sets the default only.

**Worked in Muse but 404 with your operator token?** See [docs/muse-vs-byo-auth.md](docs/muse-vs-byo-auth.md) — usually wrong dev client, URL, or public API visibility (level 10 / logout). Slug `patrick-beefers` is correct for **Patrick Beefers** (US).

Full operator setup: **[docs/self-host.md](docs/self-host.md)**.

### Attribution

World of Warcraft, WoW Forever, and Blizzard Entertainment are trademarks of **Blizzard Entertainment, Inc.** This project is **not** affiliated with or endorsed by Blizzard. Profile data is © Blizzard.

## Development

### Prerequisites

- Node.js 20+
- A Battle.net API client ([develop.battle.net](https://develop.battle.net/access/clients)) for the proxy

### Run with live API (recommended)

```bash
npm install
cp .env.example .env
# Edit .env: BLIZZARD_CLIENT_ID and BLIZZARD_CLIENT_SECRET from develop.battle.net

npm run local
```

One command runs the proxy and Vite together; **Ctrl+C** stops both. On first run, `npm run local` creates `.env.local` with `VITE_API_BASE=http://localhost:8787` so the browser talks to the proxy only.

Enter **Patrick Beefers** (or any **Firstname Surname**). No token paste, no visitor login.

Character lists use **localStorage**; API responses use **IndexedDB**.

### Operator debug (optional)

Without `VITE_API_BASE`, `npm run dev` shows an advanced token field. Prefer the proxy flow above.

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

### GitHub Pages (portfolio demo)

Workflow `.github/workflows/pages.yml` deploys on push to `main`. Enable **Settings → Pages → GitHub Actions**.

**https://colonel311.github.io/WoWforever-cards/** shows a **banner** and **sample character data** only — not live Blizzard API. To load real profiles (e.g. `patrick-beefers`), clone the repo and follow [docs/self-host.md](docs/self-host.md).

```bash
npm run build:pages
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
cp .env.example .env   # fill BLIZZARD_CLIENT_ID / BLIZZARD_CLIENT_SECRET
npm run proxy
```

For production hosting, deploy `proxy/server.mjs` to Fly.io, Railway, Render, a VPS, etc., with the same env vars (`ALLOWED_ORIGINS` should include your static site). The proxy adds:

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

## Troubleshooting (Mac Terminal smoke test)

Use this to verify your **Client ID**, **Client Secret**, **slug**, and **namespace** before pasting a token into the site. Do not paste secrets into chat or commits.

```bash
# 1) Access token (~1 hour lifetime)
curl -s -u "CLIENT_ID:CLIENT_SECRET" \
  -d grant_type=client_credentials \
  https://oauth.battle.net/token
# Copy the "access_token" value from the JSON (not the whole response).

# 2) Export token (paste the value only, not the word "Bearer")
export TOKEN='paste_access_token_here'

# 3) Slug: given name + surname from in-game, lowercased, hyphens (no realm)
export SLUG='firstname-surname'

# 4) Character summary — expect HTTP 200 + JSON (not bare "404")
curl -sS -w "\nHTTP %{http_code}\n" \
  -H "Authorization: Bearer $TOKEN" \
  "https://us.api.blizzard.com/profile/wow/character/${SLUG}?namespace=profile-forever-us&locale=en_US"

# 5) Sanity: wrong namespace often returns 401/403; missing token often returns 404
curl -sS -o /dev/null -w "no token: %{http_code}\n" \
  "https://us.api.blizzard.com/profile/wow/character/${SLUG}?namespace=profile-forever-us&locale=en_US"
```

**Known-good EU example** (may 404 on US host if that character is EU-only): slug `daxan-windfury` with `eu.api.blizzard.com` and `profile-forever-eu`.

If step 4 returns **200** in Terminal but the GitHub Pages site fails, the token is fine and the issue is likely **browser CORS** — run `npm run dev` locally, or use the optional proxy described above.

## Contributing

Issues and pull requests welcome. Please do not include real tokens or secrets in commits.

## License

MIT — see [LICENSE](LICENSE).