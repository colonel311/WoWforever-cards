# Why Muse worked but operator curl / this app 404s

This app is meant to run **self-hosted**: your **Client ID + Secret** on `proxy/server.mjs`, visitors type names only. GitHub Pages is a **UI demo**, not live API.

Muse is a separate product with its **own** Battle.net client and auth setup. That does not block you from using this repo — it explains confusing 404s when comparing tools.

## Muse vs this repo (operator view)

| | **Muse** | **WoW Forever Cards (self-host)** |
|---|----------|-----------------------------------|
| Who holds API credentials | Muse’s servers | **You** (proxy env / `.env`) |
| Visitor UX | Muse’s login | **Name only** when `VITE_API_BASE` is set |
| Typical token | User OAuth (`wow.profile`) | **Client credentials** on the proxy |
| Public slug `patrick-beefers` | Should match same Blizzard URL | Same URL via proxy |

Public profile (community docs):

```http
GET /profile/wow/character/patrick-beefers?namespace=profile-forever-us&locale=en_US
Authorization: Bearer <access_token>
```

`client_credentials` tokens **should** work on that URL (see `@pinta365/blizzard-api`). If **your** token + URL return **404** but Muse shows the character:

1. **Copy Muse’s exact request URL** from the network tab (`namespace`, host, path).
2. **Mint a token with Muse’s Client ID** in your terminal curl — if that works, your WoWforever-cards dev client is misconfigured.
3. **Public API gate** — account-level apps may show a toon while the public slug 404s if level &lt; 10 or no logout after 10. Muse may show account API fields, not the public document.
4. No documented **“Forever”** toggle in the developer portal — use `profile-forever-us`, not `profile-us`.

We do **not** require Battle.net user sign-in in this app. Fix **operator credentials + slug + region**, not end-user OAuth.