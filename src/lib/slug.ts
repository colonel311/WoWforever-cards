/** Normalize for API slug: lowercase; keep Unicode letters/digits; path is URL-encoded in requests. */
function slugPart(part: string): string {
  return part
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
}

/**
 * WoW Forever API slug: `{name}-{surname}` (lowercase, hyphens).
 * Multi-word given names become multiple segments before the surname hyphen.
 * "Daxan Windfury" → daxan-windfury; "Mary Jane Smith" → mary-jane-smith
 */
export function nameToSlug(displayName: string): string | null {
  const trimmed = displayName.trim().replace(/\s+/g, ' ')
  const rawParts = trimmed.split(' ').filter(Boolean)
  if (rawParts.length < 2) return null
  const surname = slugPart(rawParts.pop()!)
  const nameSegments = rawParts.map(slugPart).filter(Boolean)
  if (nameSegments.length === 0 || !surname) return null
  return `${nameSegments.join('-')}-${surname}`
}

/** Build the slug Blizzard uses when `name` and `surname` are separate profile fields. */
export function slugFromNameAndSurname(name: string, surname: string): string {
  const namePart = name
    .trim()
    .split(/\s+/)
    .map(slugPart)
    .filter(Boolean)
    .join('-')
  const surnamePart = slugPart(surname)
  if (!namePart || !surnamePart) return ''
  return `${namePart}-${surnamePart}`
}

export function slugToDisplay(slug: string): string {
  const idx = slug.lastIndexOf('-')
  if (idx <= 0) return slug
  const first = slug.slice(0, idx)
  const surname = slug.slice(idx + 1)
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
  return `${cap(first)} ${cap(surname)}`
}

export function isValidDisplayName(displayName: string): boolean {
  return nameToSlug(displayName) !== null
}