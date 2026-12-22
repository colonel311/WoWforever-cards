import type { EquippedItem } from '../api/types'
import { slotLabel } from './gearLevel'

const ALL_SLOTS = [
  'head',
  'neck',
  'shoulder',
  'back',
  'chest',
  'shirt',
  'tabard',
  'wrist',
  'hands',
  'waist',
  'legs',
  'feet',
  'finger_1',
  'finger_2',
  'trinket_1',
  'trinket_2',
  'main_hand',
  'off_hand',
  'ranged',
]

export function normalizeEquipmentList(items: EquippedItem[]): EquippedItem[] {
  const bySlot = new Map(items.map((i) => [i.slot, i]))
  return ALL_SLOTS.map((slot) => {
    const existing = bySlot.get(slot)
    if (existing) return existing
    return { slot, slotLabel: slotLabel(slot) }
  })
}