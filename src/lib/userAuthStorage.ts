import { normalizeAccessToken } from './normalizeToken'

const USER_TOKEN_KEY = 'wowforever.user.token'
const USER_EXPIRES_KEY = 'wowforever.user.expires'
const USER_DISPLAY_KEY = 'wowforever.user.battletag'

export interface StoredUserSession {
  accessToken: string
  expiresAt: number
  battleTag?: string
}

export function getUserSession(): StoredUserSession | null {
  try {
    const accessToken = sessionStorage.getItem(USER_TOKEN_KEY)
    const expiresAt = Number(sessionStorage.getItem(USER_EXPIRES_KEY) ?? 0)
    if (!accessToken) return null
    if (expiresAt && Date.now() > expiresAt - 60_000) {
      clearUserSession()
      return null
    }
    return {
      accessToken,
      expiresAt,
      battleTag: sessionStorage.getItem(USER_DISPLAY_KEY) ?? undefined,
    }
  } catch {
    return null
  }
}

export function setUserSession(session: StoredUserSession): void {
  sessionStorage.setItem(USER_TOKEN_KEY, normalizeAccessToken(session.accessToken))
  sessionStorage.setItem(USER_EXPIRES_KEY, String(session.expiresAt))
  if (session.battleTag) sessionStorage.setItem(USER_DISPLAY_KEY, session.battleTag)
}

export function clearUserSession(): void {
  sessionStorage.removeItem(USER_TOKEN_KEY)
  sessionStorage.removeItem(USER_EXPIRES_KEY)
  sessionStorage.removeItem(USER_DISPLAY_KEY)
}

export function isUserLoggedIn(): boolean {
  return getUserSession() !== null
}