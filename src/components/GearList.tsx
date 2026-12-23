import type { EquippedItem } from '../api/types'
import { qualityColor } from '../lib/quality'
import { weakestSlots } from '../lib/gearLevel'
import { buildGearTooltipRows, type GearTooltipRow } from '../lib/gearTooltip'
import { Tooltip } from './Tooltip'

interface GearListProps {
  equipment: EquippedItem[]
}

function GearTooltipBody({ title, rows }: { title: string; rows: GearTooltipRow[] }) {
  return (
    <div className="gear-tooltip">
      <div className="gear-tooltip-title">{title}</div>
      <dl className="gear-tooltip-dl">
        {rows.map((row) => (
          <div key={row.label} className="gear-tooltip-row">
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function GearList({ equipment }: GearListProps) {
  const weak = new Set(weakestSlots(equipment, 3).map((w) => w.slot))

  return (
    <ul className="gear-list" aria-label="Equipped gear">
      {equipment.map((item) => {
        const low = weak.has(item.slot)
        const flagged = low && (!item.name || item.requiredLevel == null)
        const equipped = Boolean(item.name)
        const tooltipRows = buildGearTooltipRows(item, {
          empty: !equipped,
          upgradePriority: flagged,
        })
        const tooltipTitle = equipped ? item.name! : item.slotLabel

        return (
          <li
            key={item.slot}
            className={`gear-row ${!item.name ? 'gear-empty' : ''} ${low ? 'gear-weak' : ''}`}
          >
            <span className="gear-slot">{item.slotLabel}</span>
            <Tooltip content={<GearTooltipBody title={tooltipTitle} rows={tooltipRows} />}>
              {equipped ? (
                <span style={{ color: qualityColor(item.quality) }} className="gear-name">
                  {item.name}
                </span>
              ) : (
                <span className="gear-name muted">
                  Empty {flagged ? '— upgrade priority' : ''}
                </span>
              )}
            </Tooltip>
            <span className="gear-req">{item.requiredLevel ?? '—'}</span>
          </li>
        )
      })}
    </ul>
  )
}