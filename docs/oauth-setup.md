# Sign in with Battle.net (user OAuth)

Muse-style login for **WoW Forever Cards** on GitHub Pages. Blizzard treats API clients as **confidential**: the **client secret cannot go in the browser**. You need a tiny **token exchange** endpoint (this repo’s `proxy/server.mjs`).

## Redirect URIs Patrick must register

Create a **new** API client at [develop.battle.net](https://develop.battle.net/access/clients) (not Muse’s client). Under **Redirect URIs**, add **both**:

| Environment | Redirect URI |
|-------------|----------------|
| **GitHub Pages (production)** | `https://colonel311.github.io/WoWforever-cards/oauth/callback` |
| **Local Vite dev** | `http://localhost:5173/oauth/callback` |

Service URL (optional): `https://colonel311.github.io/WoWforever-cards/`

Replace `colonel311` if your GitHub username differs.

## Build-time env (static site)

Set in GitHub **Repository variables** or local `.env.production.local`:

```bash
VITE_BNET_CLIENT_ID=your_client_id
VITE_OAUTH_TOKEN_PROXY=https://YOUR-PROXY-HOST/oauth/exchange
```

`VITE_OAUTH_TOKEN_PROXY` must be HTTPS in production (GitHub Pages → your proxy on Render/Fly/etc.).

## Free proxy for code exchange only (Render example)

1. Fork/deploy this repo’s `proxy/server.mjs` as a **Web Service** on [Render](https://render.com) (free tier).
2. **Environment** on Render:
   - `BLIZZARD_CLIENT_ID` — same as `VITE_BNET_CLIENT_ID`
   - `BLIZZARD_CLIENT_SECRET` — from Blizzard portal (Render secret, not in git)
   - `ALLOWED_ORIGINS` — `https://colonel311.github.io,http://localhost:5173`
3. Public URL e.g. `https://wowforever-oauth.onrender.com` → set  
   `VITE_OAUTH_TOKEN_PROXY=https://wowforever-oauth.onrender.com/oauth/exchange`

The proxy only exchanges the one-time `code` for a user `access_token`; it does not need to proxy all profile traffic unless you also set `VITE_API_BASE`.

## Local dev

```bash
# Terminal 1
export BLIZZARD_CLIENT_ID=...
export BLIZZARD_CLIENT_SECRET=...
export ALLOWED_ORIGINS=http://localhost:5173
node proxy/server.mjs

# Terminal 2
VITE_BNET_CLIENT_ID=... \
VITE_OAUTH_TOKEN_PROXY=http://localhost:8787/oauth/exchange \
npm run dev
```

Click **Sign in with Battle.net** → login → callback → user token in **sessionStorage**.

## PKCE without secret?

Blizzard does **not** officially support public SPAs without server-side exchange. This app sends **PKCE** on authorize; the proxy forwards `code_verifier` with **client_secret** on the token call (recommended pattern).

## Scopes

`wow.profile` — required for `/profile/user/wow` character list and user tokens on profile APIs.