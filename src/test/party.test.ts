import { describe, expect, it } from 'vitest'
import type { CharacterProfile } from '../api/types'
import { buildSessionGuide, evaluatePartyMembers, type PartyMemberState } from '../lib/party'

function okProfile(
  name: string,
  level: number,
  faction: 'ALLIANCE' | 'HORDE',
): { status: 'ok'; profile: CharacterProfile } {
  return {
    status: 'ok',
    profile: {
      slug: name.toLowerCase().replace(' ', '-'),
      displayName: name,
      id: 1,
      faction,
      factionName: faction,
      race: 'Human',
      className: 'Warrior',
      level,
      experience: 0,
      guildName: null,
      lastLogin: null,
      activeSpec: null,
      portraitUrl: null,
      renderUrl: null,
      equipment: [],
      gearLevel: null,
      professions: [],
      talentTrees: [],
      statistics: {},
      honorableKills: 0,
      completedQuestIds: [],
    },
  }
}

describe('party compatibility', () => {
  it('hard fails on mixed factions', () => {
    const members: PartyMemberState[] = [
      okProfile('Aly Hero', 20, 'ALLIANCE'),
      okProfile('Horde Hero', 20, 'HORDE'),
    ]
    const c = evaluatePartyMembers(members)
    expect(c.hardFail).toBe(true)
    expect(c.hardFailReasons.some((r) => r.includes('Mixed factions'))).toBe(true)
    expect(buildSessionGuide(members, c)).toBeNull()
  })

  it('hard fails on missing slot', () => {
    const c = evaluatePartyMembers([{ status: 'missing', displayName: '' }])
    expect(c.hardFail).toBe(true)
  })

  it('warns on level spread but still builds plan', () => {
    const members: PartyMemberState[] = [
      okProfile('Low Hero', 15, 'ALLIANCE'),
      okProfile('High Hero', 28, 'ALLIANCE'),
    ]
    const c = evaluatePartyMembers(members)
    expect(c.hardFail).toBe(false)
    expect(c.warn).toBe(true)
    const guide = buildSessionGuide(members, c)
    expect(guide).not.toBeNull()
    expect(guide!.headline.length).toBeGreaterThan(0)
  })

  it('flags not found', () => {
    const c = evaluatePartyMembers([{ status: 'not_found', displayName: 'Ghost Hero' }])
    expect(c.hardFail).toBe(true)
  })
})