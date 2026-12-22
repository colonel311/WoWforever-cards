import { describe, expect, it } from 'vitest'
import { mapEquipment } from '../api/mappers'
import equipmentJson from './fixtures/equipment.json'
import { computeGearLevel, weakestSlots } from '../lib/gearLevel'

describe('gear level', () => {
  const equipment = mapEquipment(equipmentJson)

  it('excludes shirt and averages required levels', () => {
    const result = computeGearLevel(equipment)
    expect(result.counted).toBe(2)
    expect(result.average).toBe(10)
  })

  it('ranks weakest and empty slots', () => {
    const weak = weakestSlots(equipment, 20)
    expect(weak[0].empty).toBe(true)
    expect(weak.find((w) => w.slot === 'main_hand')?.empty).toBe(true)
    expect(weak.find((w) => w.slot === 'chest')?.requiredLevel).toBe(8)
  })
})