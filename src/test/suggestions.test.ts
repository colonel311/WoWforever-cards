import { describe, expect, it } from 'vitest'
import type { CharacterProfile } from '../api/types'
import { buildWhereToGoNext, suggestNextDungeon } from '../lib/suggestions'

function mockProfile(overrides: Partial<CharacterProfile> = {}): CharacterProfile {
  return {
    slug: 'test-hero',
    displayName: 'Test Hero',
    id: 1,
    faction: 'HORDE',
    factionName: 'Horde',
    race: 'Orc',
    className: 'Warrior',
    level: 22,
    experience: 0,
    guildName: null,
    lastLogin: null,
    activeSpec: 'Arms',
    portraitUrl: null,
    renderUrl: null,
    equipment: [],
    gearLevel: 10,
    professions: [{ name: 'Mining', current: 70, max: 150 }],
    talentTrees: [],
    statistics: {},
    honorableKills: 0,
    completedQuestIds: [],
    ...overrides,
  }
}

describe('suggestion engine', () => {
  it('suggests a dungeon for level', () => {
    const d = suggestNextDungeon(mockProfile({ level: 22 }))
    expect(d?.dungeonName).toBeTruthy()
    expect(d!.minLevel).toBeLessThanOrEqual(24)
  })

  it('builds where-to-go bundle', () => {
    const w = buildWhereToGoNext(mockProfile())
    expect(w.gearUpgrades.length).toBeGreaterThan(0)
    expect(w.questZone?.zoneName).toBeTruthy()
  })
})