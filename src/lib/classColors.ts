const CLASS_COLORS: Record<string, string> = {
  Warrior: '#C79C6E',
  Paladin: '#F58CBA',
  Hunter: '#ABD473',
  Rogue: '#FFF569',
  Priest: '#FFFFFF',
  Shaman: '#0070DE',
  Mage: '#69CCF0',
  Warlock: '#9482C9',
  Druid: '#FF7D0A',
  'Death Knight': '#C41E3A',
}

export function classColor(className?: string): string {
  if (!className) return '#d4af37'
  return CLASS_COLORS[className] ?? '#d4af37'
}