import classicDungeons from '../data/classic-dungeons.json'
import classicZones from '../data/classic-zones.json'
import professionMilestones from '../data/profession-milestones.json'
import type { CharacterProfile, FactionType } from '../api/types'
import { weakestSlots } from './gearLevel'

export interface UpgradeSource {
  slot: string
  label: string
  sources: string[]
}

export interface NextZoneSuggestion {
  zoneName: string
  reason: string
}

export interface NextDungeonSuggestion {
  dungeonName: string
  levelsIn: number
  minLevel: number
  maxLevel: number
}

export interface ProfessionMilestoneSuggestion {
  profession: string
  title: string
  note: string
  skill: number
  current: number
}

export interface WhereToGoNext {
  gearUpgrades: UpgradeSource[]
  questZone: NextZoneSuggestion | null
  nextDungeon: NextDungeonSuggestion | null
  professionMilestones: ProfessionMilestoneSuggestion[]
}

type FactionFilter = 'alliance' | 'horde' | 'both'

function factionMatches(charFaction: FactionType | null, zoneFaction: string): boolean {
  if (zoneFaction === 'both') return true
  if (!charFaction) return true
  const f = charFaction === 'ALLIANCE' ? 'alliance' : 'horde'
  return zoneFaction === f
}

export function suggestQuestZone(profile: CharacterProfile): NextZoneSuggestion | null {
  const level = profile.level
  const completed = new Set(profile.completedQuestIds)
  const candidates = (classicZones as Array<{
    name: string
    minLevel: number
    maxLevel: number
    faction: FactionFilter | string
  }>).filter(
    (z) =>
      level >= z.minLevel - 2 &&
      level <= z.maxLevel + 3 &&
      factionMatches(profile.faction, z.faction),
  )

  if (candidates.length === 0) return null

  const scored = candidates.map((z) => {
    const mid = (z.minLevel + z.maxLevel) / 2
    const distance = Math.abs(level - mid)
    const completedPenalty = completed.size > 50 ? 0 : 0
    return { z, score: distance + completedPenalty }
  })
  scored.sort((a, b) => a.score - b.score)
  const pick = scored[0].z
  return {
    zoneName: pick.name,
    reason: `Level ${level} fits ${pick.name} (${pick.minLevel}–${pick.maxLevel}). Skip hubs you've finished — API lists ${completed.size} completed quests.`,
  }
}

export function suggestNextDungeon(profile: CharacterProfile): NextDungeonSuggestion | null {
  const level = profile.level
  const dungeons = classicDungeons as Array<{
    name: string
    minLevel: number
    maxLevel: number
    faction: string
  }>

  const eligible = dungeons.filter(
    (d) => factionMatches(profile.faction, d.faction) || d.faction === 'both',
  )

  let best: (typeof eligible)[0] | null = null
  let bestLevelsIn = Infinity

  for (const d of eligible) {
    const levelsIn = Math.max(0, d.minLevel - level)
    if (level > d.maxLevel + 2) continue
    if (levelsIn < bestLevelsIn) {
      best = d
      bestLevelsIn = levelsIn
    }
  }

  if (!best) {
    const fallback = eligible[eligible.length - 1]
    if (!fallback) return null
    return {
      dungeonName: fallback.name,
      levelsIn: 0,
      minLevel: fallback.minLevel,
      maxLevel: fallback.maxLevel,
    }
  }

  return {
    dungeonName: best.name,
    levelsIn: bestLevelsIn,
    minLevel: best.minLevel,
    maxLevel: best.maxLevel,
  }
}

const SLOT_UPGRADE_HINTS: Record<string, string[]> = {
  head: ['Scarlet Monastery (Helm drops)', 'Auction House greens near your level'],
  neck: ['Shadowfang Keep quest reward', 'Blackfathom Deeps rare necklace'],
  shoulder: ['Maraudon set pieces', 'Stranglethorn elite quests'],
  back: ['Dungeon quest cloaks', 'Tailor cloaks at Journeyman'],
  chest: ['Scarlet Monastery chest pieces', 'Profession-crafted chest'],
  wrist: ['Blacksmithing bracers', 'Low-level dungeon drops'],
  hands: ['Gnomeregan quest line', 'Leatherworking/Mining synergy'],
  waist: ['Razorfen Kraul drops', 'Auction House plate/leather belts'],
  legs: ['Scarlet Monastery leggings', 'Stranglethorn chain quests'],
  feet: ['Deadmines/Wailing Caverns boots', 'Engineering rocket boots (later)'],
  finger_1: ['Shadowfang Keep ring', 'Dungeon quest rewards'],
  finger_2: ['Blackfathom Deeps ring', 'Auction House uncommon rings'],
  trinket_1: ['WC SFK trinkets', 'Engineering explosives count for open world'],
  trinket_2: ['Scarlet Monastery trinket', 'PvP honor trinket when available'],
  main_hand: ['Dungeon weapon quests', 'Blacksmithing weapons'],
  off_hand: ['Shield from Stockade/Scarlet', 'Caster off-hand from Mara'],
  ranged: ['Hunter quest bow', 'Engineering scopes after weapon upgrade'],
}

export function suggestGearUpgrades(profile: CharacterProfile): UpgradeSource[] {
  const weak = weakestSlots(profile.equipment, 4)
  return weak.map((w) => ({
    slot: w.slot,
    label: w.label,
    sources: w.empty
      ? [`Equip any ${w.label} — check dungeon loot tables and vendors in your quest zone.`]
      : SLOT_UPGRADE_HINTS[w.slot] ?? [
          `Replace ${w.itemName ?? w.label} (req. ${w.requiredLevel ?? '?'}) via dungeons or crafting.`,
        ],
  }))
}

export function suggestProfessionMilestones(
  profile: CharacterProfile,
): ProfessionMilestoneSuggestion[] {
  const out: ProfessionMilestoneSuggestion[] = []
  for (const prof of profile.professions) {
    const next = (professionMilestones as Array<{
      profession: string
      skill: number
      title: string
      note: string
    }>).find((m) => m.profession === prof.name && m.skill > prof.current)
    if (next) {
      out.push({
        profession: prof.name,
        title: next.title,
        note: next.note,
        skill: next.skill,
        current: prof.current,
      })
    }
  }
  return out
}

export function buildWhereToGoNext(profile: CharacterProfile): WhereToGoNext {
  return {
    gearUpgrades: suggestGearUpgrades(profile),
    questZone: suggestQuestZone(profile),
    nextDungeon: suggestNextDungeon(profile),
    professionMilestones: suggestProfessionMilestones(profile),
  }
}