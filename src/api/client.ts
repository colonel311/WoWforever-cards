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
import {
  API_HOST,
  buildCharacterProfilePath,
  LOCALE,
  PROFILE_NAMESPACE,
} from './blizzardConfig'
import {
  ApiAuthError,
  CharacterNotFoundError,
  messageForAuth,
  messageForWrongNamespace,
} from './errors'

export { API_HOST, LOCALE, PROFILE_NAMESPACE } from './blizzardConfig'
export { buildCharacterProfilePath, buildCharacterProfileUrl } from './blizzardConfig'

export function buildApiBase(): string {
  return import.meta.env.VITE_API_BASE?.replace(/\/$/, '') ?? API_HOST
}

interface BlizzardFetchOptions {
  forceRefresh?: boolean
  allow404?: boolean
  slug?: string
}

async function blizzardFetch<T>(
  path: string,
  token: string,
  options?: BlizzardFetchOptions,
): Promise<{ data: T; syncedAt: number; fromCache: boolean } | null> {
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

  const trimmedToken = token.trim()
  const headers: Record<string, string> = {}
  if (trimmedToken) {
    headers.Authorization = `Bearer ${trimmedToken}`
  } else if (requiresUserToken()) {
    throw new ApiAuthError('Add a Battle.net access token in settings.', {
      status: 0,
      requestPath: path,
    })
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

  const requestPath = url.pathname + url.search

  if (res.status === 401 || res.status === 403) {
    const nsHint = messageForWrongNamespace(res.status)
    throw new ApiAuthError(nsHint ?? messageForAuth(res.status, Boolean(trimmedToken)), {
      status: res.status,
      slug: options?.slug,
      requestPath,
    })
  }

  if (res.status === 404) {
    if (options?.allow404) return null
    throw new CharacterNotFoundError(options?.slug ?? 'unknown', requestPath, {
      hintNoToken: !trimmedToken,
    })
  }

  if (!res.ok) {
    throw new Error(`Blizzard API error ${res.status}: ${res.statusText} (${requestPath})`)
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
  options?: { forceRefresh?: boolean; allow404?: boolean },
): Promise<{ data: T | null; meta: FetchBundleMeta }> {
  const fullPath = buildCharacterProfilePath(slug, endpoint)
  const result = await blizzardFetch<T>(fullPath, token, {
    forceRefresh: options?.forceRefresh,
    allow404: options?.allow404,
    slug,
  })
  if (!result) {
    return { data: null, meta: { syncedAt: Date.now(), fromCache: false } }
  }
  return { data: result.data, meta: { syncedAt: result.syncedAt, fromCache: result.fromCache } }
}

const EMPTY_MEDIA: BlizzardCharacterMedia = { assets: [] }
const EMPTY_EQUIPMENT: BlizzardEquipment = { equipped_items: [] }
const EMPTY_PROFESSIONS: BlizzardProfessions = {}
const EMPTY_SPECS: BlizzardSpecializations = {}
const EMPTY_STATS: BlizzardStatistics = {}
const EMPTY_PVP: BlizzardPvpSummary = {}
const EMPTY_QUESTS: BlizzardQuestsCompleted = { quests: [] }

export interface CharacterBundleResult {
  profile: CharacterProfile
  syncedAt: number
  fromCache: boolean
  /** Set when the character summary returns 404 from Blizzard. */
  notFoundMessage?: string
}

export async function fetchCharacterBundle(
  slug: string,
  displayName: string,
  token: string,
  options?: { forceRefresh?: boolean },
): Promise<CharacterBundleResult> {
  const force = options?.forceRefresh
  const hintNoToken = !token.trim()
  const charRes = await fetchCharacterEndpoint<BlizzardCharacter>(slug, '', token, {
      forceRefresh: force,
      allow404: true,
  })
  if (!charRes.data) {
    return {
      profile: notFoundProfile(slug, displayName),
      syncedAt: charRes.meta.syncedAt,
      fromCache: false,
      notFoundMessage: new CharacterNotFoundError(slug, buildCharacterProfilePath(slug), {
        hintNoToken,
      }).message,
    }
  }

  const [equipRes, profRes, specRes, statsRes, mediaRes, pvpRes, questRes] = await Promise.all([
      fetchCharacterEndpoint<BlizzardEquipment>(slug, 'equipment', token, { forceRefresh: force }),
      fetchCharacterEndpoint<BlizzardProfessions>(slug, 'professions', token, { forceRefresh: force }),
      fetchCharacterEndpoint<BlizzardSpecializations>(slug, 'specializations', token, { forceRefresh: force }),
      fetchCharacterEndpoint<BlizzardStatistics>(slug, 'statistics', token, { forceRefresh: force }),
      fetchCharacterEndpoint<BlizzardCharacterMedia>(slug, 'character-media', token, {
        forceRefresh: force,
        allow404: true,
      }),
      fetchCharacterEndpoint<BlizzardPvpSummary>(slug, 'pvp-summary', token, { forceRefresh: force }),
      fetchCharacterEndpoint<BlizzardQuestsCompleted>(slug, 'quests/completed', token, {
        forceRefresh: force,
        allow404: true,
      }),
  ])

  const equipment = mapEquipment(equipRes.data ?? EMPTY_EQUIPMENT)
  const media = mapMedia(mediaRes.data ?? EMPTY_MEDIA)
  const profile = assembleProfile(
    slug,
    displayName,
    charRes.data,
    equipment,
    media,
    mapProfessions(profRes.data ?? EMPTY_PROFESSIONS),
    mapSpecializations(specRes.data ?? EMPTY_SPECS),
    mapStatistics(statsRes.data ?? EMPTY_STATS),
    mapPvp(pvpRes.data ?? EMPTY_PVP),
    mapQuests(questRes.data ?? EMPTY_QUESTS),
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
  const fromCache = [charRes, equipRes, profRes, specRes, statsRes, mediaRes, pvpRes, questRes].every(
    (r) => r.meta.fromCache,
  )

  const bundleKey = `${slug}:bundle`
  await cacheSet(bundleKey, profile)

  return { profile, syncedAt, fromCache }
}

function notFoundProfile(slug: string, displayName: string): CharacterProfile {
  return {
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
  }
}