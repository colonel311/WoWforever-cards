export const QUALITY_COLORS: Record<string, string> = {
  POOR: '#9d9d9d',
  COMMON: '#ffffff',
  UNCOMMON: '#1eff00',
  RARE: '#0070dd',
  EPIC: '#a335ee',
  LEGENDARY: '#ff8000',
  ARTIFACT: '#e6cc80',
  HEIRLOOM: '#00ccff',
}

export function qualityColor(type?: string): string {
  if (!type) return QUALITY_COLORS.COMMON
  return QUALITY_COLORS[type.toUpperCase()] ?? QUALITY_COLORS.COMMON
}