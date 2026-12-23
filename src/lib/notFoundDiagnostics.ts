import { buildCharacterProfileUrl, getRegionConfig, type BlizzardRegion } from '../api/regionConfig'
import type { AccountProfileDiagnosis } from '../api/accountProfile'
import type { RegionProbeHit } from '../api/regionProbe'
import { describeRegionProbe } from '../api/regionProbe'

export const README_TROUBLESHOOTING =
  'https://github.com/colonel311/WoWforever-cards#troubleshooting-mac-terminal-smoke-test'

export const MUSE_AUTH_DOC = 'https://github.com/colonel311/WoWforever-cards/blob/main/docs/muse-vs-byo-auth.md'

export interface NotFoundDiagnostics {
  slug: string
  displayName: string
  region: BlizzardRegion
  apiHost: string
  profileNamespace: string
  summaryUrl: string
  statusUrl: string
  hadToken: boolean
  statusCodeOnStatusEndpoint?: number
  regionProbe?: RegionProbeHit[]
  account?: AccountProfileDiagnosis
}

export function buildNotFoundChecklist(d: NotFoundDiagnostics): string[] {
  const items = [
    `API slug: ${d.slug} (from “${d.displayName}”). Confirm the in-game surname spelling on the character sheet.`,
    `Request URL: ${d.summaryUrl}`,
    `Region: ${d.region.toUpperCase()} — ${d.profileNamespace} on ${d.apiHost}.`,
  ]
  if (!d.hadToken) {
    items.push(
      'Paste a valid access_token; Blizzard often returns 404 without Authorization: Bearer.',
    )
  }
  if (d.account?.likelyClientCredentialsOnly) {
    items.push(
      'Your token looks like client credentials (account API returned 401/403). Muse-style apps often use Battle.net login (user token + wow.profile) and /profile/user/wow — different from our public slug lookup.',
    )
    items.push(
      'Public /profile/wow/character/{slug} should still work with client credentials per community docs. If curl 404s with a fresh token, compare Muse’s exact request URL and try the same Client ID Muse uses for token curl.',
    )
  }
  if (d.account?.matchingSlug) {
    items.push(
      `Your Battle.net account lists this toon as ${d.account.matchingSlug.name} ${d.account.matchingSlug.surname} (slug ${d.account.matchingSlug.slug}). If that slug differs, use it in the app.`,
    )
    items.push(
      'If the slug matches but the public profile is still 404, the character may be under level 10 or not logged out after 10 — account API lists all levels; public API does not.',
    )
  } else if (d.account?.status === 200 && d.account.characters.length > 0) {
    items.push(
      `This slug was not found in your account’s ${d.account.characters.length} Forever character(s). Check spelling or region.`,
    )
  }
  const probeHint = d.regionProbe ? describeRegionProbe(d.regionProbe) : null
  if (probeHint) items.push(probeHint)
  items.push('Level 10+ and log out once after 10 for the public profile API.')
  return items
}

export function formatNotFoundMessage(d: NotFoundDiagnostics): string {
  const parts = [
    `404 for slug "${d.slug}" on ${d.apiHost} (${d.profileNamespace}).`,
  ]
  const probeHint = d.regionProbe ? describeRegionProbe(d.regionProbe) : null
  if (probeHint) parts.push(probeHint)
  if (d.account?.likelyClientCredentialsOnly) {
    parts.push('Token appears to be client-credentials only (account API denied).')
  }
  if (d.account?.matchingSlug && d.account.matchingSlug.slug !== d.slug) {
    parts.push(`Account API suggests slug: ${d.account.matchingSlug.slug}`)
  }
  return parts.join(' ')
}

export function buildNotFoundDiagnostics(
  slug: string,
  displayName: string,
  region: BlizzardRegion,
  extras: {
    hadToken: boolean
    statusCodeOnStatusEndpoint?: number
    regionProbe?: RegionProbeHit[]
    account?: AccountProfileDiagnosis
  },
): NotFoundDiagnostics {
  const { apiHost, profileNamespace } = getRegionConfig(region)
  return {
    slug,
    displayName,
    region,
    apiHost,
    profileNamespace,
    summaryUrl: buildCharacterProfileUrl(slug, '', region),
    statusUrl: buildCharacterProfileUrl(slug, 'status', region),
    hadToken: extras.hadToken,
    statusCodeOnStatusEndpoint: extras.statusCodeOnStatusEndpoint,
    regionProbe: extras.regionProbe,
    account: extras.account,
  }
}