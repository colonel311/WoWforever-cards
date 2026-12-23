import { describe, expect, it } from 'vitest'
import { mapEquipment, mapProfessions, mapPvp } from '../api/mappers'
import equipmentJson from './fixtures/equipment.json'
import equipmentForeverJson from './fixtures/equipment-forever.json'

describe('mappers', () => {
  it('maps equipment slots (nested item fields — legacy fixture)', () => {
    const items = mapEquipment(equipmentJson)
    expect(items.find((i) => i.slot === 'head')?.requiredLevel).toBe(12)
  })

  it('maps equipment slots with Forever row-level name/quality/level', () => {
    const items = mapEquipment(equipmentForeverJson)
    const head = items.find((i) => i.slot === 'head')
    expect(head?.name).toBe('Worn Leather Cap')
    expect(head?.quality).toBe('COMMON')
    expect(head?.itemLevel).toBe(5)
    expect(items.find((i) => i.slot === 'chest')?.itemLevel).toBe(8)
    expect(head?.requiredLevel).toBe(3)
    expect(items.find((i) => i.slot === 'chest')?.requiredLevel).toBe(8)
    expect(items.find((i) => i.slot === 'main_hand')?.name).toBeUndefined()
  })

  it('maps professions tiers', () => {
    const prof = mapProfessions({
      primaries: [
        {
          profession: { name: 'Mining', id: 1 },
          tiers: [{ skill_points: 80, max_skill_points: 150 }],
        },
      ],
    })
    expect(prof[0].current).toBe(80)
  })

  it('maps honorable kills', () => {
    expect(mapPvp({ honorable_kills: 42 })).toBe(42)
  })
})