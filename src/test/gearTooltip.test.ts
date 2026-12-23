import { describe, expect, it } from 'vitest'
import { buildGearTooltipRows, formatQualityLabel } from '../lib/gearTooltip'
import type { EquippedItem } from '../api/types'

const baseItem: EquippedItem = {
  slot: 'head',
  slotLabel: 'Head',
  name: 'Worn Leather Cap',
  quality: 'COMMON',
  itemLevel: 5,
  requiredLevel: 3,
}

describe('gearTooltip', () => {
  it('formats quality labels', () => {
    expect(formatQualityLabel('EPIC')).toBe('Epic')
    expect(formatQualityLabel(undefined)).toBeNull()
  })

  it('builds full rows for equipped items', () => {
    const rows = buildGearTooltipRows(baseItem)
    expect(rows.map((r) => r.label)).toEqual(['Slot', 'Quality', 'Item level', 'Required level'])
    expect(rows.find((r) => r.label === 'Item level')?.value).toBe('5')
  })

  it('falls back when only slot is known', () => {
    const rows = buildGearTooltipRows({ slot: 'neck', slotLabel: 'Neck', name: 'Simple Amulet' })
    expect(rows.some((r) => r.label === 'Details')).toBe(true)
  })

  it('describes empty upgrade-priority slots', () => {
    const rows = buildGearTooltipRows(
      { slot: 'feet', slotLabel: 'Feet' },
      { empty: true, upgradePriority: true },
    )
    expect(rows.some((r) => r.value.includes('Upgrade priority'))).toBe(true)
  })
})