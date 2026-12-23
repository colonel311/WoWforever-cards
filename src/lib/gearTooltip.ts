import type { EquippedItem } from '../api/types'

export interface GearTooltipRow {
  label: string
  value: string
}

export function formatQualityLabel(type?: string): string | null {
  if (!type) return null
  const lower = type.toLowerCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

/** Rows for the equipment hover panel (pure data — easy to test). */
export function buildGearTooltipRows(
  item: EquippedItem,
  options?: { empty?: boolean; upgradePriority?: boolean },
): GearTooltipRow[] {
  if (options?.empty) {
    const rows: GearTooltipRow[] = [{ label: 'Slot', value: item.slotLabel }]
    rows.push({ label: 'Status', value: 'No item equipped' })
    if (options.upgradePriority) {
      rows.push({
        label: 'Suggestion',
        value: 'Upgrade priority — one of your weakest slots',
      })
    }
    return rows
  }

  const rows: GearTooltipRow[] = [{ label: 'Slot', value: item.slotLabel }]
  const quality = formatQualityLabel(item.quality)
  if (quality) rows.push({ label: 'Quality', value: quality })
  if (item.itemLevel != null) rows.push({ label: 'Item level', value: String(item.itemLevel) })
  if (item.requiredLevel != null) {
    rows.push({ label: 'Required level', value: String(item.requiredLevel) })
  }
  if (rows.length === 1) {
    rows.push({
      label: 'Details',
      value: 'Blizzard did not return quality or level for this item',
    })
  }
  return rows
}