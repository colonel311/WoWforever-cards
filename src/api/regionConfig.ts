/** Blizzard WoW Forever profile API — per-region host, namespace, locale. */

export type BlizzardRegion = 'us' | 'eu' | 'kr' | 'tw'

export interface RegionConfig {
  region: BlizzardRegion
  apiHost: string
  profileNamespace: string
  locale: string
  label: string
}

const REGIONS: Record<BlizzardRegion, Omit<RegionConfig, 'region'>> = {
  us: {
    apiHost: 'https://us.api.blizzard.com',
    profileNamespace: 'profile-forever-us',
    locale: 'en_US',
    label: 'US / Americas',
  },
  eu: {
    apiHost: 'https://eu.api.blizzard.com',
    profileNamespace: 'profile-forever-eu',
    locale: 'en_GB',
    label: 'EU',
  },
  kr: {
    apiHost: 'https://kr.api.blizzard.com',
    profileNamespace: 'profile-forever-kr',
    locale: 'ko_KR',
    label: 'KR',
  },
  tw: {
    apiHost: 'https://tw.api.blizzard.com',
    profileNamespace: 'profile-forever-tw',
    locale: 'zh_TW',
    label: 'TW',
  },
}

export const PROBE_REGIONS: BlizzardRegion[] = ['us', 'eu']

export function isBlizzardRegion(raw: string): raw is BlizzardRegion {
  return raw === 'us' || raw === 'eu' || raw === 'kr' || raw === 'tw'
}

export function getDefaultRegion(): BlizzardRegion {
  const fromEnv = (import.meta.env.VITE_BLIZZARD_REGION as string | undefined)?.toLowerCase()
  if (fromEnv && isBlizzardRegion(fromEnv)) return fromEnv
  return 'us'
}

export function getRegionConfig(region: BlizzardRegion = getDefaultRegion()): RegionConfig {
  const base = REGIONS[region]
  return { region, ...base }
}

export function buildCharacterProfilePath(
  slug: string,
  subpath = '',
  region: BlizzardRegion = getDefaultRegion(),
): string {
  const { profileNamespace, locale } = getRegionConfig(region)
  const encoded = encodeURIComponent(slug)
  const base = `/profile/wow/character/${encoded}`
  const path = subpath ? `${base}/${subpath.replace(/^\//, '')}` : base
  return `${path}?namespace=${profileNamespace}&locale=${locale}`
}

export function buildCharacterProfileUrl(
  slug: string,
  subpath = '',
  region: BlizzardRegion = getDefaultRegion(),
): string {
  const { apiHost } = getRegionConfig(region)
  return `${apiHost.replace(/\/$/, '')}${buildCharacterProfilePath(slug, subpath, region)}`
}

export const FOREVER_API_SMOKE_SLUG = 'daxan-windfury'