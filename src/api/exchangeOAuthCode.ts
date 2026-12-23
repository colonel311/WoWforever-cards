import { getOAuthClientId, getOAuthTokenExchangeUrl, oauthRedirectUri } from '../lib/bnetOAuth'

export interface TokenExchangeResult {
  access_token: string
  expires_in?: number
  token_type?: string
}

export async function exchangeAuthorizationCode(
  code: string,
  codeVerifier: string,
): Promise<TokenExchangeResult> {
  const proxyUrl = getOAuthTokenExchangeUrl()
  const clientId = getOAuthClientId()
  if (!proxyUrl || !clientId) {
    throw new Error('OAuth is not configured in this build (client ID or token proxy URL missing).')
  }
  const res = await fetch(proxyUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      code,
      redirect_uri: oauthRedirectUri(),
      code_verifier: codeVerifier,
      client_id: clientId,
    }),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Token exchange failed (${res.status}): ${text}`)
  }
  return (await res.json()) as TokenExchangeResult
}