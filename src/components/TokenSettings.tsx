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
        {advanced ? 'Operator debug: paste API access token' : 'Battle.net access token (bring your own)'}
      </summary>
      <p className="hint">
        For normal use, run <code>proxy/server.mjs</code> with Client ID/Secret and set{' '}
        <code>VITE_API_BASE</code> instead of pasting tokens. This field is for local operator debugging
        only.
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