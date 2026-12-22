import type { FactionType } from '../api/types'

export function FactionAccent({ faction }: { faction: FactionType | null }) {
  if (!faction) return null
  const label = faction === 'ALLIANCE' ? 'Alliance' : 'Horde'
  const cls = faction === 'ALLIANCE' ? 'faction-alliance' : 'faction-horde'
  return (
    <span className={`faction-dot ${cls}`} title={label} aria-label={label}>
      <span className="sr-only">{label}</span>
    </span>
  )
}