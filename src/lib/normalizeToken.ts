/** User might paste "Bearer eyJ..." or extra whitespace. */
export function normalizeAccessToken(raw: string): string {
  let t = raw.trim()
  if (/^bearer\s+/i.test(t)) {
    t = t.replace(/^bearer\s+/i, '')
  }
  return t.trim()
}