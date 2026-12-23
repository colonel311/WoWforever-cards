import { cacheGet, cacheSet } from '../lib/cache'
import { getStoredRegion } from '../lib/regionStorage'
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
import { isPortfolioDemo, requiresUserToken } from '../lib/apiMode'
import { buildDemoBundle } from '../lib/demoProfile'
import { getActiveRegionConfig } from './blizzardConfig'
import {
  buildCharacterProfilePath,
  buildCharacterProfileUrl,
  getRegionConfig,
  type BlizzardRegion,
} from './regionConfig'
import {
  ApiAuthError,
  CharacterNotFoundError,
  messageForAuth,
  messageForWrongNamespace,
} from './errors'
import { diagnoseAccountProfile } from './accountProfile'
import { fetchCharacterStatusCode, probeCharacterInRegions } from './regionProbe'
import {
  buildNotFoundDiagnostics,
  formatNotFoundMessage,
  type NotFoundDiagnostics,
} from '../lib/notFoundDiagnostics'

export { getActiveRegionConfig, buildCharacterProfilePath, buildCharacterProfileUrl } from './blizzardConfig'
export type { BlizzardRegion } from './regionConfig'

export function buildApiBase(): string {
  const proxy = import.meta.env.VITE_API_BASE?.replace(/\/$/, '')
  if (proxy) return proxy
  return getActiveRegionConfig().apiHost
}

interface BlizzardFetchOptions {
  forceRefresh?: boolean
  allow404?: boolean
  slug?: string
  region?: BlizzardRegion
}

async function blizzardFetch<T>(
  path: string,
  token: string,
  options?: BlizzardFetchOptions,
): Promise<{ data: T; syncedAt: number; fromCache: boolean } | null> {
  const region = options?.region ?? getStoredRegion()
  const { profileNamespace, locale } = getRegionConfig(region)
  const cacheKey = `fetch:${region}:${path}`
  if (!options?.forceRefresh) {
    const cached = await cacheGet<T>(cacheKey)
    if (cached) {
      return { data: cached.data, syncedAt: cached.syncedAt, fromCache: true }
    }
  }

  const base = buildApiBase()
  const url = new URL(path.startsWith('http') ? path : `${base}${path}`)
  if (!url.searchParams.has('namespace')) {
    url.searchParams.set('namespace', profileNamespace)
    url.searchParams.set('locale', locale)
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
  options?: { forceRefresh?: boolean; allow404?: boolean; region?: BlizzardRegion },
): Promise<{ data: T | null; meta: FetchBundleMeta }> {
  const region = options?.region ?? getStoredRegion()
  const fullPath = buildCharacterProfilePath(slug, endpoint, region)
  const result = await blizzardFetch<T>(fullPath, token, {
    forceRefresh: options?.forceRefresh,
    allow404: options?.allow404,
    slug,
    region,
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
  notFoundMessage?: string
  notFoundDiagnostics?: NotFoundDiagnostics
}

async function buildNotFoundResult(
  slug: string,
  displayName: string,
  token: string,
  region: BlizzardRegion,
  syncedAt: number,
): Promise<CharacterBundleResult> {
  const hadToken = Boolean(token.trim())
  const [statusCode, regionProbe, account] = await Promise.all([
    fetchCharacterStatusCode(slug, token, region),
    hadToken ? probeCharacterInRegions(slug, token) : Promise.resolve([]),
    hadToken ? diagnoseAccountProfile(slug, token, region) : Promise.resolve(undefined),
  ])
  const diagnostics = buildNotFoundDiagnostics(slug, displayName, region, {
    hadToken,
    statusCodeOnStatusEndpoint: statusCode,
    regionProbe,
    account,
  })
  return {
    profile: notFoundProfile(slug, displayName),
    syncedAt,
    fromCache: false,
    notFoundMessage: formatNotFoundMessage(diagnostics),
    notFoundDiagnostics: diagnostics,
  }
}

export async function fetchCharacterBundle(
  slug: string,
  displayName: string,
  token: string,
  options?: { forceRefresh?: boolean; region?: BlizzardRegion },
): Promise<CharacterBundleResult> {
  if (isPortfolioDemo()) {
    return buildDemoBundle(slug, displayName.trim() || slug)
  }

  const force = options?.forceRefresh
  const region = options?.region ?? getStoredRegion()

  const charRes = await fetchCharacterEndpoint<BlizzardCharacter>(slug, '', token, {
    forceRefresh: force,
    allow404: true,
    region,
  })
  if (!charRes.data) {
    return buildNotFoundResult(slug, displayName, token, region, charRes.meta.syncedAt)
  }

  const [equipRes, profRes, specRes, statsRes, mediaRes, pvpRes, questRes] = await Promise.all([
    fetchCharacterEndpoint<BlizzardEquipment>(slug, 'equipment', token, { forceRefresh: force, region }),
    fetchCharacterEndpoint<BlizzardProfessions>(slug, 'professions', token, { forceRefresh: force, region }),
    fetchCharacterEndpoint<BlizzardSpecializations>(slug, 'specializations', token, { forceRefresh: force, region }),
    fetchCharacterEndpoint<BlizzardStatistics>(slug, 'statistics', token, { forceRefresh: force, region }),
    fetchCharacterEndpoint<BlizzardCharacterMedia>(slug, 'character-media', token, {
      forceRefresh: force,
      allow404: true,
      region,
    }),
    fetchCharacterEndpoint<BlizzardPvpSummary>(slug, 'pvp-summary', token, { forceRefresh: force, region }),
    fetchCharacterEndpoint<BlizzardQuestsCompleted>(slug, 'quests/completed', token, {
      forceRefresh: force,
      allow404: true,
      region,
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

  const bundleKey = `${region}:${slug}:bundle`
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

/** Exposed for tests and README — exact URL the browser requests (no token). */
export function getCharacterSummaryRequestUrl(slug: string, region?: BlizzardRegion): string {
  return buildCharacterProfileUrl(slug, '', region ?? getStoredRegion())
}