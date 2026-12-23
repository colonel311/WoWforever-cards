import { useCallback, useEffect, useState } from 'react'
import { fetchCharacterBundle } from '../api/client'
import type { CharacterProfile } from '../api/types'
import { ApiAuthError } from '../api/types'
import { requiresUserToken } from '../lib/apiMode'
import { cacheClearCharacter } from '../lib/cache'
import { checkRefreshAllowed, recordRefresh } from '../lib/refreshLimit'
import type { BlizzardRegion } from '../api/regionConfig'
import type { NotFoundDiagnostics } from '../lib/notFoundDiagnostics'
import { nameToSlug } from '../lib/slug'

export interface UseCharacterProfileResult {
  profile: CharacterProfile | null
  loading: boolean
  error: string | null
  notFoundDiagnostics: NotFoundDiagnostics | null
  syncedAt: number | null
  fromCache: boolean
  refresh: () => void
}

export function useCharacterProfile(
  displayName: string,
  token: string,
  region: BlizzardRegion,
): UseCharacterProfileResult {
  const [profile, setProfile] = useState<CharacterProfile | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [syncedAt, setSyncedAt] = useState<number | null>(null)
  const [fromCache, setFromCache] = useState(false)
  const [notFoundDiagnostics, setNotFoundDiagnostics] = useState<NotFoundDiagnostics | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const refresh = useCallback(async () => {
    const slug = nameToSlug(displayName)
    if (!slug) {
      setProfile(null)
      setError(null)
      return
    }
    if (requiresUserToken() && !token.trim()) {
      setProfile(null)
      setError('Add a Battle.net access token in settings.')
      return
    }
    setLoading(true)
    setError(null)
    setNotFoundDiagnostics(null)
    try {
      const force = refreshKey > 0
      if (force) await cacheClearCharacter(slug)
      const result = await fetchCharacterBundle(slug, displayName.trim(), token, {
        forceRefresh: force,
        region,
      })
      setProfile(result.profile)
      setSyncedAt(result.syncedAt)
      setFromCache(result.fromCache)
      if (result.profile.notFound) {
        setNotFoundDiagnostics(result.notFoundDiagnostics ?? null)
        setError(
          result.notFoundMessage ??
            'Character not found or below level 10. They must log out once after reaching level 10.',
        )
      }
    } catch (e) {
      if (e instanceof ApiAuthError) setError(e.message)
      else setError(e instanceof Error ? e.message : 'Unknown error')
      setProfile(null)
      setNotFoundDiagnostics(null)
    } finally {
      setLoading(false)
    }
  }, [displayName, token, region, refreshKey])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const manualRefresh = useCallback(() => {
    const check = checkRefreshAllowed()
    if (!check.allowed) return
    recordRefresh()
    setRefreshKey((k) => k + 1)
  }, [])

  return {
    profile,
    loading,
    error,
    notFoundDiagnostics,
    syncedAt,
    fromCache,
    refresh: manualRefresh,
  }
}