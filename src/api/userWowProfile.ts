import { parseAccountCharacters, type AccountCharacterRef } from './accountProfile'
import { getRegionConfig, type BlizzardRegion } from './regionConfig'

export async function fetchAccountCharacterList(
  userToken: string,
  region: BlizzardRegion,
): Promise<AccountCharacterRef[]> {
  const trimmed = userToken.trim()
  if (!trimmed) return []
  const { apiHost, profileNamespace, locale } = getRegionConfig(region)
  const profilePath = `/profile/user/wow?namespace=${profileNamespace}&locale=${locale}`
  const res = await fetch(`${apiHost}${profilePath}`, {
    headers: { Authorization: `Bearer ${trimmed}` },
  })
  if (!res.ok) return []
  const json = await res.json()
  return parseAccountCharacters(json)
}