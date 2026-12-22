/** WoW Forever slug: `{name}-{surname}` lowercase with hyphen. */
export function nameToSlug(displayName: string): string | null {
  const trimmed = displayName.trim().replace(/\s+/g, ' ')
  const parts = trimmed.split(' ')
  if (parts.length < 2) return null
  const surname = parts.pop()!
  const first = parts.join(' ')
  if (!first || !surname) return null
  return `${first}-${surname}`.toLowerCase()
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