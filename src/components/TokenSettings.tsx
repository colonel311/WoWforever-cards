import { useState } from 'react'

interface TokenSettingsProps {
  token: string
  onSave: (token: string) => void
  advanced?: boolean
}

export function TokenSettings({ token, onSave, advanced }: TokenSettingsProps) {
  const [local, setLocal] = useState(token)
  const [open, setOpen] = useState(!advanced && !token)

  return (
    <details className="token-settings" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        {advanced ? 'Advanced: paste client_credentials token' : 'Battle.net access token (bring your own)'}
      </summary>
      <p className="hint">
        Create a{' '}
        <a href="https://develop.battle.net/access/clients" target="_blank" rel="noreferrer">
          Battle.net API client
        </a>
        , then paste a client-credentials or user token. Stored only in your browser (localStorage).
        Never commit secrets.
      </p>
      <label className="sr-only" htmlFor="bnet-token">
        Access token
      </label>
      <input
        id="bnet-token"
        type="password"
        autoComplete="off"
        placeholder="Bearer token value"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        className="input"
      />
      <button type="button" className="btn btn-gold" onClick={() => onSave(local.trim())}>
        Save token
      </button>
    </details>
  )
}