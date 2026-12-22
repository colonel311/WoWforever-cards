import type { EquippedItem } from '../api/types'
import { qualityColor } from '../lib/quality'
import { weakestSlots } from '../lib/gearLevel'
import { Tooltip } from './Tooltip'

interface GearListProps {
  equipment: EquippedItem[]
}

export function GearList({ equipment }: GearListProps) {
  const weak = new Set(weakestSlots(equipment, 3).map((w) => w.slot))

  return (
    <ul className="gear-list" aria-label="Equipped gear">
      {equipment.map((item) => {
        const low = weak.has(item.slot)
        const flagged = low && (!item.name || item.requiredLevel == null)
        return (
          <li
            key={item.slot}
            className={`gear-row ${!item.name ? 'gear-empty' : ''} ${low ? 'gear-weak' : ''}`}
          >
            <span className="gear-slot">{item.slotLabel}</span>
            {item.name ? (
              <Tooltip
                content={
                  <>
                    {item.quality && <span>Quality: {item.quality}</span>}
                    {item.requiredLevel != null && (
                      <span> Required level: {item.requiredLevel}</span>
                    )}
                  </>
                }
              >
                <span style={{ color: qualityColor(item.quality) }} className="gear-name">
                  {item.name}
                </span>
              </Tooltip>
            ) : (
              <span className="gear-name muted">Empty {flagged ? '— upgrade priority' : ''}</span>
            )}
            <span className="gear-req">{item.requiredLevel ?? '—'}</span>
          </li>
        )
      })}
    </ul>
  )
}