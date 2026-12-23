# Muse vs Bring Your Own Token (this app)

Patrick’s Muse app and **WoW Forever Cards** can both talk to Blizzard, but they often use **different auth paths**. That explains “works in Muse, 404 here” even when the slug is correct.

## What Muse typically does

- **Authorization code OAuth** with a redirect URI (Muse’s callback URL).
- Exchanges code for a **user access token** with scope `wow.profile` (token exchange happens **server-side** — the client secret never lives in the browser).
- Can call **`GET /profile/user/wow?namespace=profile-forever-us`**, which lists **all** Forever characters on that Battle.net account (any level), each with a `character.href` like:
  - `https://us.api.blizzard.com/profile/wow/character/patrick-beefers?namespace=profile-forever-us`

Muse may show data from the **account** response or follow that `href` using the **same user token**.

## What this GitHub Pages app does

- **No backend** — you paste a short-lived **access token** yourself.
- Intended flow: **`client_credentials`** token from your dev client:
  ```bash
  curl -u "CLIENT_ID:CLIENT_SECRET" -d grant_type=client_credentials https://oauth.battle.net/token
  ```
- Loads only the **public** realmless profile:
  ```http
  GET /profile/wow/character/{name}-{surname}?namespace=profile-forever-us&locale=en_US
  Authorization: Bearer <access_token>
  ```

Community probing (Blizzard forums, [WoW Forever API notes](https://mhuijskens.com/WoWForever/Api/)) says **client credentials should work** for any level-10+ character on that public URL — same as the open-source `@pinta365/blizzard-api` library (`createClient({ clientId, clientSecret })`).

## Concrete differences that cause Muse ✓ and curl ✗

| Check | Muse | This app / Terminal |
|--------|------|---------------------|
| Token type | Usually **user** (`wow.profile`) | Usually **client_credentials** |
| Account API `/profile/user/wow` | Works | **401/403** with client_credentials (expected) |
| Public slug `patrick-beefers` | May work with **user** token | Should work with **either** token type if character is on public API |
| Client ID | Muse’s Battle.net app | Patrick’s **other** dev client — must still be a valid API client |
| Secret in browser | No | No (paste token only) |

If **public** `patrick-beefers` returns **404** in Terminal with a **fresh client_credentials** token but Muse shows the toon:

1. **Compare URLs** — In Muse (network tab or logs), copy the **exact** profile URL Muse calls (host, path, `namespace=`). It must match:
   `https://us.api.blizzard.com/profile/wow/character/patrick-beefers?namespace=profile-forever-us&locale=en_US`
2. **Try Muse’s Client ID** for the token `curl` — rules out a misconfigured **new** dev client.
3. **Try a user token** — Log in via Muse or your own OAuth with `wow.profile`, paste that access token into this app **temporarily** (same Bearer header). If the sheet loads, the gap is client-credentials vs user token for your client/character state.
4. **Public vs account gate** — User token can list the character on `/profile/user/wow` while the **public** slug still returns **404** if the toon is **&lt; 10** or hasn’t **logged out** after 10. Muse may still display account-list fields.

## Blizzard developer portal

There is **no separate “WoW Forever” product toggle** documented. You create a standard API client (Client ID + Secret). Forever is selected by **`namespace=profile-forever-us`** on the request, not by retail `profile-us`.

Redirect URL / Service URL matter for **user login** flows; they do **not** affect client_credentials token minting.

## Future: “Sign in with Battle.net” here

A proper login button **cannot** safely use the client secret on GitHub Pages. Options:

- **A.** Small **proxy** (this repo’s `proxy/server.mjs`) performs code exchange and optionally calls Blizzard with server-side client credentials.
- **B.** User pastes a **user** access token (advanced) after their own OAuth test.

Until then, use the README **Troubleshooting** smoke test and this app’s **not found** panel (shows the exact request URL and token-type hints).