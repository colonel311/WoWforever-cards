import { assembleProfile, mapEquipment } from '../api/mappers'
import type { CharacterBundleResult } from '../api/client'
import charFixture from '../fixtures/character.json'
import equipFixture from '../fixtures/equipment.json'
import type { BlizzardCharacter, BlizzardEquipment } from '../api/types'

/** Portfolio demo on GitHub Pages — not live Blizzard data. */
export function buildDemoBundle(slug: string, displayName: string): CharacterBundleResult {
  const parts = displayName.trim().split(/\s+/)
  const raw: BlizzardCharacter = {
    ...(charFixture as BlizzardCharacter),
    name: parts[0] ?? 'Demo',
    surname: parts.slice(1).join(' ') || 'Hero',
  }
  const equipment = mapEquipment(equipFixture as BlizzardEquipment)
  const profile = assembleProfile(
    slug,
    displayName.trim() || slug,
    raw,
    equipment,
    { portrait: null, render: null },
    [{ name: 'Mining', current: 45, max: 75 }],
    [{ specName: 'Elemental', loadouts: ['Demo loadout'] }],
    { Strength: 42, Stamina: 38 },
    3,
    [101, 102],
  )
  return { profile, syncedAt: Date.now(), fromCache: false }
}