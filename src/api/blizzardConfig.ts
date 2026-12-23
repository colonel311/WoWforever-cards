/** Blizzard WoW Forever profile API (US default). See README for EU/KR/TW hosts. */

export type BlizzardRegion = 'us' | 'eu' | 'kr' | 'tw'

const REGION_HOST: Record<BlizzardRegion, string> = {
  us: 'https://us.api.blizzard.com',
  eu: 'https://eu.api.blizzard.com',
  kr: 'https://kr.api.blizzard.com',
  tw: 'https://tw.api.blizzard.com',
}

const REGION_NAMESPACE: Record<BlizzardRegion, string> = {
  us: 'profile-forever-us',
  eu: 'profile-forever-eu',
  kr: 'profile-forever-kr',
  tw: 'profile-forever-tw',
}

const REGION_LOCALE: Record<BlizzardRegion, string> = {
  us: 'en_US',
  eu: 'en_GB',
  kr: 'ko_KR',
  tw: 'zh_TW',
}

function parseRegion(raw: string | undefined): BlizzardRegion {
  const r = (raw ?? 'us').toLowerCase()
  if (r === 'eu' || r === 'kr' || r === 'tw') return r
  return 'us'
}

export const BLIZZARD_REGION = parseRegion(import.meta.env.VITE_BLIZZARD_REGION)

export const API_HOST = REGION_HOST[BLIZZARD_REGION]
export const PROFILE_NAMESPACE = REGION_NAMESPACE[BLIZZARD_REGION]
export const LOCALE = REGION_LOCALE[BLIZZARD_REGION]

/** Known-good example slug (EU character); use in README smoke tests. */
export const FOREVER_API_SMOKE_SLUG = 'daxan-windfury'

export function buildCharacterProfilePath(slug: string, subpath = ''): string {
  const encoded = encodeURIComponent(slug)
  const base = `/profile/wow/character/${encoded}`
  const path = subpath ? `${base}/${subpath.replace(/^\//, '')}` : base
  return `${path}?namespace=${PROFILE_NAMESPACE}&locale=${LOCALE}`
}

export function buildCharacterProfileUrl(slug: string, subpath = '', apiBase = API_HOST): string {
  return `${apiBase.replace(/\/$/, '')}${buildCharacterProfilePath(slug, subpath)}`
}