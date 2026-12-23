/** Battle.net authorization code + PKCE helpers (browser). Token exchange needs server proxy. */

export const BNET_AUTHORIZE_URL = 'https://oauth.battle.net/authorize'
export const BNET_OAUTH_SCOPE = 'wow.profile'

const STATE_KEY = 'wowforever.oauth.state'
const VERIFIER_KEY = 'wowforever.oauth.verifier'

function randomBytesUrlSafe(length: number): string {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  return base64UrlEncode(bytes)
}

function base64UrlEncode(buffer: Uint8Array): string {
  let binary = ''
  for (const b of buffer) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export async function sha256Base64Url(input: string): Promise<string> {
  const data = new TextEncoder().encode(input)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return base64UrlEncode(new Uint8Array(hash))
}

/** Redirect URI Patrick must register (matches GitHub Pages + local dev). */
export function oauthRedirectUri(): string {
  const base = import.meta.env.BASE_URL ?? '/'
  const normalizedBase = base.endsWith('/') ? base : `${base}/`
  const path = `${normalizedBase}oauth/callback`.replace(/\/+/g, '/')
  if (path.startsWith('http')) return path
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://colonel311.github.io'
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`
}

export function getOAuthClientId(): string | null {
  const id = import.meta.env.VITE_BNET_CLIENT_ID?.trim()
  return id || null
}

export function getOAuthTokenExchangeUrl(): string | null {
  const url = import.meta.env.VITE_OAUTH_TOKEN_PROXY?.trim().replace(/\/$/, '')
  return url || null
}

export function oauthConfigured(): boolean {
  return Boolean(getOAuthClientId() && getOAuthTokenExchangeUrl())
}

export async function beginBattleNetLogin(region: 'us' | 'eu' = 'us'): Promise<void> {
  const clientId = getOAuthClientId()
  if (!clientId) throw new Error('VITE_BNET_CLIENT_ID is not set in this build.')
  const verifier = randomBytesUrlSafe(32)
  const challenge = await sha256Base64Url(verifier)
  const state = randomBytesUrlSafe(16)
  sessionStorage.setItem(STATE_KEY, state)
  sessionStorage.setItem(VERIFIER_KEY, verifier)

  const redirectUri = oauthRedirectUri()
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: BNET_OAUTH_SCOPE,
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  })
  const authorizeHost =
    region === 'eu' ? 'https://oauth.battle.net/authorize' : 'https://oauth.battle.net/authorize'
  void authorizeHost
  window.location.assign(`${BNET_AUTHORIZE_URL}?${params}`)
}

export interface OAuthCallbackParams {
  code: string
  state: string
}

export function popOAuthVerifier(): string | null {
  const v = sessionStorage.getItem(VERIFIER_KEY)
  sessionStorage.removeItem(VERIFIER_KEY)
  return v
}

export function popOAuthState(): string | null {
  const s = sessionStorage.getItem(STATE_KEY)
  sessionStorage.removeItem(STATE_KEY)
  return s
}

export function parseOAuthCallback(search: string): OAuthCallbackParams | { error: string } {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`)
  const err = params.get('error')
  if (err) return { error: params.get('error_description') ?? err }
  const code = params.get('code')
  const state = params.get('state')
  if (!code || !state) return { error: 'Missing code or state from Battle.net.' }
  return { code, state }
}

export function buildAuthorizeUrlForTest(clientId: string, redirectUri: string, state: string, challenge: string): string {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: BNET_OAUTH_SCOPE,
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  })
  return `${BNET_AUTHORIZE_URL}?${params}`
}