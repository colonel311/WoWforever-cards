# Self-hosting (real Blizzard API)

End users **only enter character names**. They never see Battle.net login or API tokens.

You (the operator) keep **Client ID** and **Client Secret** on a small **proxy** or in your local `.env`.

## Quick start (local)

```bash
npm install
cp .env.example .env
# Edit .env: set BLIZZARD_CLIENT_ID and BLIZZARD_CLIENT_SECRET from develop.battle.net

npm run local
```

`npm run local` starts the Blizzard proxy and the Vite dev server together (prefixed logs in one terminal). It creates `.env.local` with `VITE_API_BASE=http://localhost:8787` if that file is missing. **Ctrl+C** stops both.

Open the Vite URL, type **Patrick Beefers**, load the sheet. No token field in the UI.

To run them separately: `npm run proxy` in one terminal and `npm run dev` in another (still use `.env` + `.env.local` as above).

## How it works

| Piece | Role |
|--------|------|
| `proxy/server.mjs` | OAuth **client_credentials** to Blizzard; proxies `/profile/...` |
| `VITE_API_BASE` | Browser calls your proxy only |
| Static React app | Character names → slug → proxy → Blizzard `profile-forever-us` |

## GitHub Pages vs downloadable app

- **Pages** (`npm run build:pages`): **portfolio demo** with sample data — banner explains this.
- **Real API**: clone repo, `npm run local` (or deploy app + proxy together).

Optional: deploy proxy to Render/Fly and build the site with `VITE_API_BASE=https://your-proxy.example.com` for friends.

## Troubleshooting `patrick-beefers` 404

Slug is correct for **Patrick Beefers** on US Forever. If curl 404s with your operator token:

1. Confirm URL: `https://us.api.blizzard.com/profile/wow/character/patrick-beefers?namespace=profile-forever-us&locale=en_US`
2. Send `Authorization: Bearer` — missing token often returns **404**, not 401.
3. Use the **same Client ID** as a working tool (e.g. Muse) for the token curl.
4. Level **10+** and **log out once** after 10 for the **public** profile API.
5. See [muse-vs-byo-auth.md](muse-vs-byo-auth.md) if Muse works but your dev client does not.

## Advanced (operators only)

`VITE_SHOW_TOKEN_UI=true` — shows BYO token field for debugging without proxy.