/** Normalize for API slug: lowercase, apostrophes removed, non-alphanumerics dropped. */
function slugPart(part: string): string {
  return part
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[^a-z0-9]/g, '')
}

/**
 * WoW Forever slug: first name + surname, lowercase, joined with hyphens.
 * "Daxan Windfury" → daxan-windfury; "Mary Jane Smith" → mary-jane-smith
 */
export function nameToSlug(displayName: string): string | null {
  const trimmed = displayName.trim().replace(/\s+/g, ' ')
  const rawParts = trimmed.split(' ').filter(Boolean)
  if (rawParts.length < 2) return null
  const parts = rawParts.map(slugPart).filter(Boolean)
  if (parts.length < 2) return null
  return parts.join('-')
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