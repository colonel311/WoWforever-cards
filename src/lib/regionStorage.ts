import { getDefaultRegion, isBlizzardRegion, type BlizzardRegion } from '../api/regionConfig'

const REGION_KEY = 'wowforever.bnet.region'

export function getStoredRegion(): BlizzardRegion {
  try {
    const raw = localStorage.getItem(REGION_KEY)
    if (raw && isBlizzardRegion(raw)) return raw
  } catch {
    /* ignore */
  }
  return getDefaultRegion()
}

export function setStoredRegion(region: BlizzardRegion): void {
  localStorage.setItem(REGION_KEY, region)
}