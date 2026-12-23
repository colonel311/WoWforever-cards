import { getRegionConfig, type BlizzardRegion } from './regionConfig'

export interface AccountCharacterRef {
  name: string
  surname: string
  slug: string
  href: string
}

export interface AccountProfileDiagnosis {
  status: number
  /** client_credentials tokens typically cannot call this (401/403). */
  likelyClientCredentialsOnly: boolean
  characters: AccountCharacterRef[]
  matchingSlug: AccountCharacterRef | null
}

interface RawAccountResponse {
  wow_accounts?: Array<{
    characters?: Array<{
      character?: { href?: string }
      name?: string
      surname?: string
    }>
  }>
}

export function slugFromHref(href: string): string | null {
  const m = href.match(/\/profile\/wow\/character\/([^/?]+)/i)
  return m ? decodeURIComponent(m[1]).toLowerCase() : null
}

export function parseAccountCharacters(json: RawAccountResponse): AccountCharacterRef[] {
  const out: AccountCharacterRef[] = []
  for (const acct of json.wow_accounts ?? []) {
    for (const ch of acct.characters ?? []) {
      const href = ch.character?.href ?? ''
      const name = ch.name ?? ''
      const surname = ch.surname ?? ''
      const slug =
        (href ? slugFromHref(href) : null) ??
        (name && surname ? `${name}-${surname}`.toLowerCase().replace(/\s+/g, '-') : '')
      if (!slug) continue
      out.push({ name, surname, slug, href })
    }
  }
  return out
}

/** Muse-style user tokens list every Forever toon here; client-credentials usually get 401. */
export async function diagnoseAccountProfile(
  slug: string,
  token: string,
  region: BlizzardRegion,
): Promise<AccountProfileDiagnosis> {
  const trimmed = token.trim()
  if (!trimmed) {
    return { status: 0, likelyClientCredentialsOnly: true, characters: [], matchingSlug: null }
  }
  const { apiHost, profileNamespace, locale } = getRegionConfig(region)
  const profilePath = `/profile/user/wow?namespace=${profileNamespace}&locale=${locale}`
  try {
    const res = await fetch(`${apiHost}${profilePath}`, {
      headers: { Authorization: `Bearer ${trimmed}` },
    })
    if (res.status === 401 || res.status === 403) {
      return {
        status: res.status,
        likelyClientCredentialsOnly: true,
        characters: [],
        matchingSlug: null,
      }
    }
    if (!res.ok) {
      return { status: res.status, likelyClientCredentialsOnly: false, characters: [], matchingSlug: null }
    }
    const json = (await res.json()) as RawAccountResponse
    const characters = parseAccountCharacters(json)
    const needle = slug.toLowerCase()
    const matchingSlug =
      characters.find((c) => c.slug === needle) ??
      characters.find((c) => hrefEndsWithSlug(c.href, needle)) ??
      null
    return { status: 200, likelyClientCredentialsOnly: false, characters, matchingSlug }
  } catch {
    return { status: 0, likelyClientCredentialsOnly: false, characters: [], matchingSlug: null }
  }
}

function hrefEndsWithSlug(href: string, slug: string): boolean {
  return slugFromHref(href) === slug
}