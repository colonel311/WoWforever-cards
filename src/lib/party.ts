import classicDungeons from '../data/classic-dungeons.json'
import type { CharacterProfile, FactionType } from '../api/types'
import { buildWhereToGoNext, type WhereToGoNext } from './suggestions'

export type PartyMemberState =
  | { status: 'ok'; profile: CharacterProfile }
  | { status: 'missing'; displayName: string }
  | { status: 'not_found'; displayName: string }
  | { status: 'below_ten'; displayName: string; level: number }

export interface PartyCompatibility {
  hardFail: boolean
  hardFailReasons: string[]
  warn: boolean
  warnReasons: string[]
  factions: Map<string, FactionType | null>
  lowestLevel: number | null
  levelSpread: number | null
}

export function evaluatePartyMembers(members: PartyMemberState[]): PartyCompatibility {
  const hardFailReasons: string[] = []
  const warnReasons: string[] = []
  const factions = new Map<string, FactionType | null>()

  for (const m of members) {
    if (m.status === 'missing') {
      hardFailReasons.push(`Empty party slot — enter a full name (Firstname Surname).`)
    } else if (m.status === 'not_found') {
      hardFailReasons.push(
        `${m.displayName} was not found (may be below level 10 or hasn't logged out since creation).`,
      )
    } else if (m.status === 'below_ten') {
      hardFailReasons.push(`${m.displayName} is level ${m.level} — API requires level 10+.`)
    } else {
      factions.set(m.profile.displayName, m.profile.faction)
    }
  }

  const factionValues = [...factions.values()].filter(Boolean) as FactionType[]
  const uniqueFactions = new Set(factionValues)
  if (uniqueFactions.size > 1) {
    const lines = [...factions.entries()].map(
      ([name, f]) => `${name}: ${f === 'ALLIANCE' ? 'Alliance' : 'Horde'}`,
    )
    hardFailReasons.push(
      `Mixed factions — party cannot share most quests and open-world content. ${lines.join(' · ')}`,
    )
  }

  const levels = members
    .filter((m): m is { status: 'ok'; profile: CharacterProfile } => m.status === 'ok')
    .map((m) => m.profile.level)

  let levelSpread: number | null = null
  let lowestLevel: number | null = null
  if (levels.length > 0) {
    lowestLevel = Math.min(...levels)
    const highest = Math.max(...levels)
    levelSpread = highest - lowestLevel
    if (levelSpread > 5) {
      warnReasons.push(
        `Level spread is ${levelSpread} (${lowestLevel}–${highest}). Lower levels earn reduced XP; plan catch-up in dungeon brackets.`,
      )
    }
  }

  const bracketOverlap = findSharedDungeonBracket(levels)
  if (levels.length >= 2 && !bracketOverlap) {
    warnReasons.push(
      'No clean shared dungeon bracket for all members — session will lean on open-world quests anchored to the lowest level.',
    )
  }

  return {
    hardFail: hardFailReasons.length > 0,
    hardFailReasons,
    warn: warnReasons.length > 0,
    warnReasons,
    factions,
    lowestLevel,
    levelSpread,
  }
}

function findSharedDungeonBracket(levels: number[]): boolean {
  if (levels.length < 2) return true
  const dungeons = classicDungeons as Array<{ minLevel: number; maxLevel: number }>
  for (const d of dungeons) {
    if (levels.every((l) => l >= d.minLevel - 2 && l <= d.maxLevel + 2)) {
      return true
    }
  }
  return false
}

export interface SessionGuide {
  headline: string
  why: string
  sessionShape: string[]
  professionSynergy: string
  levelingTracker: string
  fallback: string
  whereToGo: WhereToGoNext | null
}

export function buildSessionGuide(
  members: PartyMemberState[],
  compatibility: PartyCompatibility,
): SessionGuide | null {
  if (compatibility.hardFail) return null

  const okMembers = members.filter(
    (m): m is { status: 'ok'; profile: CharacterProfile } => m.status === 'ok',
  )
  if (okMembers.length === 0) return null

  const anchor = okMembers.reduce((low, m) =>
    m.profile.level < low.profile.level ? m : low,
  )
  const catchUpTarget = compatibility.lowestLevel != null ? compatibility.lowestLevel + 5 : anchor.profile.level
  const anchorSuggestions = buildWhereToGoNext(anchor.profile)

  const dungeon = anchorSuggestions.nextDungeon
  const zone = anchorSuggestions.questZone

  const headline = dungeon
    ? dungeon.levelsIn === 0
      ? `Run ${dungeon.dungeonName} as a full party`
      : `Quest toward ${dungeon.dungeonName} (${dungeon.levelsIn} levels until minimum ${dungeon.minLevel})`
    : zone
      ? `Open-world in ${zone.zoneName}`
      : 'Grouped leveling session'

  const why =
    anchorSuggestions.gearUpgrades.length > 0
      ? `Weakest gear on ${anchor.profile.displayName}: ${anchorSuggestions.gearUpgrades[0].label}. Dungeons and zone quests drop upgrades.`
      : 'Balanced gear — focus XP and profession mats for the group.'

  const sessionShape = [
    `Meet in ${zone?.zoneName ?? 'a shared hub'} — faction-safe for all members.`,
    dungeon && dungeon.levelsIn === 0
      ? `Queue/walk ${dungeon.dungeonName} (${dungeon.minLevel}–${dungeon.maxLevel}) for loot and xp.`
      : `Chain quests 2–3 levels below ${anchor.profile.displayName} to pull up stragglers (target ~${catchUpTarget}).`,
    'Profession pass: gather mats for mileage milestones after the session.',
  ]

  const profNames = okMembers.flatMap((m) => m.profile.professions.map((p) => p.name))
  const uniqueProf = [...new Set(profNames)]
  const professionSynergy =
    uniqueProf.length > 0
      ? `Party crafts: ${uniqueProf.join(', ')}. Pair ${uniqueProf[0]} gathers with dungeon downtime for skill-ups.`
      : 'No primaries detected — pick up Journeyman gathering professions for group buffs.'

  const levelingTracker = `Anchor: ${anchor.profile.displayName} (level ${anchor.profile.level}). Catch-up target level ${catchUpTarget} for lowest member${
    compatibility.levelSpread != null && compatibility.levelSpread > 5
      ? ' — expect diminished XP until within 5 levels'
      : ''
  }.`

  const fallback =
    dungeon != null
      ? `If dungeon lockout or travel is painful, split for 30m solo quests in ${zone?.zoneName ?? 'nearest bracket zone'} and regroup.`
      : 'If members drift apart, set a 45-minute regroup timer at a flight path.'

  return {
    headline,
    why,
    sessionShape,
    professionSynergy,
    levelingTracker,
    fallback,
    whereToGo: anchorSuggestions,
  }
}