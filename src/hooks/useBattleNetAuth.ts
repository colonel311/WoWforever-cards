import { useCallback, useEffect, useState } from 'react'
import type { BlizzardRegion } from '../api/regionConfig'
import { fetchAccountCharacterList } from '../api/userWowProfile'
import type { AccountCharacterRef } from '../api/accountProfile'
import { beginBattleNetLogin, oauthConfigured } from '../lib/bnetOAuth'
import {
  clearUserSession,
  getUserSession,
  type StoredUserSession,
} from '../lib/userAuthStorage'
import { getStoredToken } from '../lib/storage'
import { normalizeAccessToken } from '../lib/normalizeToken'

export interface UseBattleNetAuthResult {
  /** User OAuth session token, or null if logged out. */
  userSession: StoredUserSession | null
  /** Token to pass to Blizzard APIs: user session first, else BYO paste. */
  apiToken: string
  loggedInWithBattleNet: boolean
  oauthReady: boolean
  characters: AccountCharacterRef[]
  charactersLoading: boolean
  login: () => Promise<void>
  logout: () => void
  reloadCharacters: () => Promise<void>
  /** Advanced BYO token (localStorage). */
  byoToken: string
  setByoToken: (t: string) => void
}

export function useBattleNetAuth(region: BlizzardRegion): UseBattleNetAuthResult {
  const [userSession, setUserSessionState] = useState<StoredUserSession | null>(() => getUserSession())

  useEffect(() => {
    const sync = () => setUserSessionState(getUserSession())
    sync()
    window.addEventListener('focus', sync)
    return () => window.removeEventListener('focus', sync)
  }, [])
  const [byoToken, setByoTokenState] = useState(getStoredToken)
  const [characters, setCharacters] = useState<AccountCharacterRef[]>([])
  const [charactersLoading, setCharactersLoading] = useState(false)

  const apiToken = userSession?.accessToken ?? normalizeAccessToken(byoToken)

  const reloadCharacters = useCallback(async () => {
    if (!userSession?.accessToken) {
      setCharacters([])
      return
    }
    setCharactersLoading(true)
    try {
      const list = await fetchAccountCharacterList(userSession.accessToken, region)
      setCharacters(list)
    } catch {
      setCharacters([])
    } finally {
      setCharactersLoading(false)
    }
  }, [userSession?.accessToken, region])

  useEffect(() => {
    void reloadCharacters()
  }, [reloadCharacters])

  const login = useCallback(async () => {
    await beginBattleNetLogin(region === 'eu' ? 'eu' : 'us')
  }, [region])

  const logout = useCallback(() => {
    clearUserSession()
    setUserSessionState(null)
    setCharacters([])
  }, [])

  const setByoToken = useCallback((t: string) => {
    setByoTokenState(normalizeAccessToken(t))
  }, [])

  return {
    userSession,
    apiToken,
    loggedInWithBattleNet: Boolean(userSession),
    oauthReady: oauthConfigured(),
    characters,
    charactersLoading,
    login,
    logout,
    reloadCharacters,
    byoToken,
    setByoToken,
  }
}
