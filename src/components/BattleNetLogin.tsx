import { oauthRedirectUri } from '../lib/bnetOAuth'
import type { AccountCharacterRef } from '../api/accountProfile'

interface BattleNetLoginProps {
  oauthReady: boolean
  loggedIn: boolean
  battleTag?: string
  onLogin: () => void
  onLogout: () => void
  characters: AccountCharacterRef[]
  charactersLoading: boolean
  onPickCharacter: (displayName: string) => void
}

export function BattleNetLogin({
  oauthReady,
  loggedIn,
  battleTag,
  onLogin,
  onLogout,
  characters,
  charactersLoading,
  onPickCharacter,
}: BattleNetLoginProps) {
  if (!oauthReady) {
    return (
      <section className="panel bnet-login">
        <p>
          <strong>Sign in with Battle.net</strong> is not configured in this build yet. Set{' '}
          <code>VITE_BNET_CLIENT_ID</code> and <code>VITE_OAUTH_TOKEN_PROXY</code> at build time, and
          deploy the token-exchange endpoint (see README).
        </p>
        <p className="hint">Redirect URI to register: {oauthRedirectUri()}</p>
      </section>
    )
  }

  if (loggedIn) {
    return (
      <section className="panel bnet-login" aria-label="Battle.net session">
        <p>
          Signed in with Battle.net{battleTag ? ` (${battleTag})` : ''}.{' '}
          <button type="button" className="btn btn-ghost" onClick={onLogout}>
            Log out
          </button>
        </p>
        {charactersLoading && <p className="hint">Loading your Forever characters…</p>}
        {!charactersLoading && characters.length > 0 && (
          <div className="account-chars">
            <p className="hint">Your Forever characters (from account API):</p>
            <ul>
              {characters.map((c) => (
                <li key={c.slug}>
                  <button
                    type="button"
                    className="btn btn-ghost char-pick"
                    onClick={() => onPickCharacter(`${c.name} ${c.surname}`)}
                  >
                    {c.name} {c.surname}{' '}
                    <span className="mono">({c.slug})</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    )
  }

  return (
    <section className="panel bnet-login">
      <button type="button" className="btn btn-gold bnet-signin" onClick={onLogin}>
        Sign in with Battle.net
      </button>
      <p className="hint">Uses Muse-style user OAuth (<code>wow.profile</code>) — not client_credentials paste.</p>
    </section>
  )
}