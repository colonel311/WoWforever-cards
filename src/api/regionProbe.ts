import {
  buildCharacterProfilePath,
  getRegionConfig,
  PROBE_REGIONS,
  type BlizzardRegion,
} from './regionConfig'

export interface RegionProbeHit {
  region: BlizzardRegion
  status: number
  apiHost: string
  profileNamespace: string
}

/** Lightweight GET (summary) — no cache. Used when the active region returns 404. */
export async function probeCharacterInRegions(
  slug: string,
  token: string,
  regions: BlizzardRegion[] = PROBE_REGIONS,
): Promise<RegionProbeHit[]> {
  const trimmed = token.trim()
  if (!trimmed || !slug) return []

  const headers: Record<string, string> = { Authorization: `Bearer ${trimmed}` }
  const results: RegionProbeHit[] = []

  await Promise.all(
    regions.map(async (region) => {
      const { apiHost, profileNamespace } = getRegionConfig(region)
      const path = buildCharacterProfilePath(slug, '', region)
      const url = `${apiHost}${path}`
      try {
        const res = await fetch(url, { headers })
        results.push({ region, status: res.status, apiHost, profileNamespace })
      } catch {
        results.push({ region, status: 0, apiHost, profileNamespace })
      }
    }),
  )

  return results.sort((a, b) => a.region.localeCompare(b.region))
}

export async function fetchCharacterStatusCode(
  slug: string,
  token: string,
  region: BlizzardRegion,
): Promise<number> {
  const { apiHost } = getRegionConfig(region)
  const path = buildCharacterProfilePath(slug, 'status', region)
  const trimmed = token.trim()
  if (!trimmed) return 404
  try {
    const res = await fetch(`${apiHost}${path}`, {
      headers: { Authorization: `Bearer ${trimmed}` },
    })
    return res.status
  } catch {
    return 0
  }
}

export function describeRegionProbe(hits: RegionProbeHit[]): string | null {
  const ok = hits.filter((h) => h.status === 200)
  if (ok.length === 0) return null
  const names = ok.map((h) => `${h.region.toUpperCase()} (${h.profileNamespace})`).join(', ')
  return `Blizzard returned 200 for this slug in: ${names}. Switch **Region** in the app and reload.`
}