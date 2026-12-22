import type { EquippedItem } from '../api/types'

const EXCLUDED_SLOTS = new Set(['shirt', 'tabard'])

export interface GearLevelResult {
  average: number | null
  counted: number
  items: { slot: string; requiredLevel: number }[]
}

/** "Gear level" = average required level of equipped items (honest proxy for item level). */
export function computeGearLevel(equipment: EquippedItem[]): GearLevelResult {
  const qualifying = equipment.filter((item) => {
    if (EXCLUDED_SLOTS.has(item.slot)) return false
    if (item.requiredLevel == null || item.requiredLevel <= 0) return false
    return true
  })

  if (qualifying.length === 0) {
    return { average: null, counted: 0, items: [] }
  }

  const sum = qualifying.reduce((acc, item) => acc + (item.requiredLevel ?? 0), 0)
  return {
    average: Math.round((sum / qualifying.length) * 10) / 10,
    counted: qualifying.length,
    items: qualifying.map((i) => ({ slot: i.slot, requiredLevel: i.requiredLevel! })),
  }
}

export interface WeakestSlot {
  slot: string
  label: string
  requiredLevel: number | null
  empty: boolean
  itemName?: string
}

const SLOT_ORDER = [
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

const SLOT_LABELS: Record<string, string> = {
  head: 'Head',
  neck: 'Neck',
  shoulder: 'Shoulder',
  back: 'Back',
  chest: 'Chest',
  shirt: 'Shirt',
  tabard: 'Tabard',
  wrist: 'Wrist',
  hands: 'Hands',
  waist: 'Waist',
  legs: 'Legs',
  feet: 'Feet',
  finger_1: 'Finger',
  finger_2: 'Finger',
  trinket_1: 'Trinket',
  trinket_2: 'Trinket',
  main_hand: 'Main Hand',
  off_hand: 'Off Hand',
  ranged: 'Ranged',
}

export function weakestSlots(equipment: EquippedItem[], limit = 3): WeakestSlot[] {
  const bySlot = new Map(equipment.map((e) => [e.slot, e]))
  const ranked: WeakestSlot[] = []

  for (const slot of SLOT_ORDER) {
    if (EXCLUDED_SLOTS.has(slot)) continue
    const item = bySlot.get(slot)
    if (!item || !item.name) {
      ranked.push({
        slot,
        label: SLOT_LABELS[slot] ?? slot,
        requiredLevel: null,
        empty: true,
      })
      continue
    }
    ranked.push({
      slot,
      label: SLOT_LABELS[slot] ?? slot,
      requiredLevel: item.requiredLevel ?? null,
      empty: false,
      itemName: item.name,
    })
  }

  ranked.sort((a, b) => {
    if (a.empty && !b.empty) return -1
    if (!a.empty && b.empty) return 1
    if (a.empty && b.empty) return 0
    return (a.requiredLevel ?? 0) - (b.requiredLevel ?? 0)
  })

  return ranked.slice(0, limit)
}

export function slotLabel(slot: string): string {
  return SLOT_LABELS[slot] ?? slot
}