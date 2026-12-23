import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { exchangeAuthorizationCode } from '../api/exchangeOAuthCode'
import {
  parseOAuthCallback,
  popOAuthState,
  popOAuthVerifier,
} from '../lib/bnetOAuth'
import { setUserSession } from '../lib/userAuthStorage'
import { normalizeAccessToken } from '../lib/normalizeToken'
import { Banner } from '../components/Banner'

export function OAuthCallbackPage() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const run = async () => {
      const parsed = parseOAuthCallback(window.location.search)
      if ('error' in parsed) {
        setError(parsed.error)
        return
      }
      const expectedState = popOAuthState()
      if (!expectedState || expectedState !== parsed.state) {
        setError('OAuth state mismatch — try signing in again.')
        return
      }
      const verifier = popOAuthVerifier()
      if (!verifier) {
        setError('Missing PKCE verifier — try signing in again.')
        return
      }
      try {
        const tokens = await exchangeAuthorizationCode(parsed.code, verifier)
        const expiresAt = Date.now() + (tokens.expires_in ?? 3600) * 1000
        setUserSession({
          accessToken: normalizeAccessToken(tokens.access_token),
          expiresAt,
        })
        navigate('/', { replace: true })
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Token exchange failed')
      }
    }
    void run()
  }, [navigate])

  if (error) {
    return (
      <Banner variant="error" title="Battle.net sign-in failed">
        <p>{error}</p>
        <button type="button" className="btn btn-gold" onClick={() => navigate('/')}>
          Back to app
        </button>
      </Banner>
    )
  }

  return <p className="loading">Completing Battle.net sign-in…</p>
}