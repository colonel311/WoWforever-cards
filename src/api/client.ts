import { cacheGet, cacheSet } from '../lib/cache'
import {
  assembleProfile,
  mapEquipment,
  mapMedia,
  mapProfessions,
  mapPvp,
  mapQuests,
  mapSpecializations,
  mapStatistics,
} from './mappers'
import type {
  BlizzardCharacter,
  BlizzardCharacterMedia,
  BlizzardEquipment,
  BlizzardProfessions,
  BlizzardPvpSummary,
  BlizzardQuestsCompleted,
  BlizzardSpecializations,
  BlizzardStatistics,
  CharacterProfile,
} from './types'
import { requiresUserToken } from '../lib/apiMode'
import { ApiAuthError, CharacterNotFoundError } from './types'

export const API_HOST = 'https://us.api.blizzard.com'
export const PROFILE_NAMESPACE = 'profile-forever-us'
export const LOCALE = 'en_US'

export function buildApiBase(): string {
  return import.meta.env.VITE_API_BASE?.replace(/\/$/, '') ?? API_HOST
}

async function blizzardFetch<T>(
  path: string,
  token: string,
  options?: { forceRefresh?: boolean },
): Promise<{ data: T; syncedAt: number; fromCache: boolean }> {
  const cacheKey = `fetch:${path}`
  if (!options?.forceRefresh) {
    const cached = await cacheGet<T>(cacheKey)
    if (cached) {
      return { data: cached.data, syncedAt: cached.syncedAt, fromCache: true }
    }
  }

  const base = buildApiBase()
  const url = new URL(path.startsWith('http') ? path : `${base}${path}`)
  if (!path.includes('namespace=')) {
    url.searchParams.set('namespace', PROFILE_NAMESPACE)
    url.searchParams.set('locale', LOCALE)
  }

  const headers: Record<string, string> = {}
  if (token.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`
  } else if (requiresUserToken()) {
    throw new ApiAuthError('Add a Battle.net access token in settings.')
  }
  if (options?.forceRefresh) {
    headers['X-Force-Refresh'] = '1'
  }

  let res: Response
  try {
    res = await fetch(url.toString(), { headers })
  } catch {
    throw new Error(
      'Network error talking to Blizzard. If you are on GitHub Pages, try again after a deploy fix, or use npm run dev locally.',
    )
  }

  if (res.status === 429) {
    throw new Error('Rate limit reached. Try again later — refreshes are capped to protect the API.')
  }
  if (res.status === 401 || res.status === 403) {
    throw new ApiAuthError('Invalid or expired Battle.net token. Check your credentials.')
  }
  if (res.status === 404) {
    throw new CharacterNotFoundError(path)
  }
  if (!res.ok) {
    throw new Error(`Blizzard API error ${res.status}: ${res.statusText}`)
  }

  const data = (await res.json()) as T
  const syncedAt = await cacheSet(cacheKey, data)
  return { data, syncedAt, fromCache: false }
}

export interface FetchBundleMeta {
  syncedAt: number
  fromCache: boolean
}

async function fetchCharacterEndpoint<T>(
  slug: string,
  endpoint: string,
  token: string,
  forceRefresh?: boolean,
): Promise<{ data: T; meta: FetchBundleMeta }> {
  const path = `/profile/wow/character/${encodeURIComponent(slug)}/${endpoint}`.replace(/\/$/, '')
  const fullPath =
    endpoint === ''
      ? `/profile/wow/character/${encodeURIComponent(slug)}?namespace=${PROFILE_NAMESPACE}&locale=${LOCALE}`
      : `${path}?namespace=${PROFILE_NAMESPACE}&locale=${LOCALE}`
  const { data, syncedAt, fromCache } = await blizzardFetch<T>(fullPath, token, { forceRefresh })
  return { data, meta: { syncedAt, fromCache } }
}

export interface CharacterBundleResult {
  profile: CharacterProfile
  syncedAt: number
  fromCache: boolean
}

export async function fetchCharacterBundle(
  slug: string,
  displayName: string,
  token: string,
  options?: { forceRefresh?: boolean },
): Promise<CharacterBundleResult> {
  const force = options?.forceRefresh
  try {
    const [charRes, equipRes, profRes, specRes, statsRes, mediaRes, pvpRes, questRes] = await Promise.all([
      fetchCharacterEndpoint<BlizzardCharacter>(slug, '', token, force),
      fetchCharacterEndpoint<BlizzardEquipment>(slug, 'equipment', token, force),
      fetchCharacterEndpoint<BlizzardProfessions>(slug, 'professions', token, force),
      fetchCharacterEndpoint<BlizzardSpecializations>(slug, 'specializations', token, force),
      fetchCharacterEndpoint<BlizzardStatistics>(slug, 'statistics', token, force),
      fetchCharacterEndpoint<BlizzardCharacterMedia>(slug, 'character-media', token, force),
      fetchCharacterEndpoint<BlizzardPvpSummary>(slug, 'pvp-summary', token, force),
      fetchCharacterEndpoint<BlizzardQuestsCompleted>(slug, 'quests/completed', token, force),
    ])

    const equipment = mapEquipment(equipRes.data)
    const media = mapMedia(mediaRes.data)
    const profile = assembleProfile(
      slug,
      displayName,
      charRes.data,
      equipment,
      media,
      mapProfessions(profRes.data),
      mapSpecializations(specRes.data),
      mapStatistics(statsRes.data),
      mapPvp(pvpRes.data),
      mapQuests(questRes.data),
    )

    const syncedAt = Math.max(
      charRes.meta.syncedAt,
      equipRes.meta.syncedAt,
      profRes.meta.syncedAt,
      specRes.meta.syncedAt,
      statsRes.meta.syncedAt,
      mediaRes.meta.syncedAt,
      pvpRes.meta.syncedAt,
      questRes.meta.syncedAt,
    )
    const fromCache = [
      charRes,
      equipRes,
      profRes,
      specRes,
      statsRes,
      mediaRes,
      pvpRes,
      questRes,
    ].every((r) => r.meta.fromCache)

    const bundleKey = `${slug}:bundle`
    await cacheSet(bundleKey, profile)

    return { profile, syncedAt, fromCache }
  } catch (e) {
    if (e instanceof CharacterNotFoundError) {
      return {
        profile: {
          slug,
          displayName,
          id: 0,
          faction: null,
          factionName: '',
          race: '',
          className: '',
          level: 0,
          experience: 0,
          guildName: null,
          lastLogin: null,
          activeSpec: null,
          portraitUrl: null,
          renderUrl: null,
          equipment: [],
          gearLevel: null,
          professions: [],
          talentTrees: [],
          statistics: {},
          honorableKills: 0,
          completedQuestIds: [],
          notFound: true,
        },
        syncedAt: Date.now(),
        fromCache: false,
      }
    }
    throw e
  }
}