import { describe, expect, it } from 'vitest'
import { mapEquipment, mapProfessions, mapPvp } from '../api/mappers'
import equipmentJson from './fixtures/equipment.json'

describe('mappers', () => {
  it('maps equipment slots', () => {
    const items = mapEquipment(equipmentJson)
    expect(items.find((i) => i.slot === 'head')?.requiredLevel).toBe(12)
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