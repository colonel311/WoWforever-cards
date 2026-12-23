import type {
  BlizzardCharacter,
  BlizzardEquipment,
  BlizzardCharacterMedia,
  BlizzardProfessions,
  BlizzardSpecializations,
  BlizzardStatistics,
  BlizzardPvpSummary,
  BlizzardQuestsCompleted,
  CharacterProfile,
  EquippedItem,
  FactionType,
} from './types'
import { slotLabel } from '../lib/gearLevel'
import { normalizeEquipmentList } from '../lib/equipmentSlots'
import { computeGearLevel } from '../lib/gearLevel'

const SLOT_TYPE_MAP: Record<string, string> = {
  HEAD: 'head',
  NECK: 'neck',
  SHOULDER: 'shoulder',
  BACK: 'back',
  CHEST: 'chest',
  SHIRT: 'shirt',
  TABARD: 'tabard',
  WRIST: 'wrist',
  HANDS: 'hands',
  WAIST: 'waist',
  LEGS: 'legs',
  FEET: 'feet',
  FINGER_1: 'finger_1',
  FINGER_2: 'finger_2',
  TRINKET_1: 'trinket_1',
  TRINKET_2: 'trinket_2',
  MAIN_HAND: 'main_hand',
  OFF_HAND: 'off_hand',
  RANGED: 'ranged',
}

export function mapEquipment(raw: BlizzardEquipment): EquippedItem[] {
  const mapped = (raw.equipped_items ?? []).map((row) => {
    const slotKey = row.slot?.type ?? 'UNKNOWN'
    const slot = SLOT_TYPE_MAP[slotKey] ?? slotKey.toLowerCase()
    const nested = row.item
    return {
      slot,
      slotLabel: slotLabel(slot),
      name: row.name ?? nested?.name,
      quality: row.quality?.type ?? nested?.quality?.type,
      itemLevel: row.level?.value ?? nested?.level?.value,
      requiredLevel: row.requirements?.level?.value ?? nested?.requirements?.level?.value,
    }
  })
  return normalizeEquipmentList(mapped)
}

export function mapProfessions(raw: BlizzardProfessions): CharacterProfile['professions'] {
  const all = [...(raw.primaries ?? []), ...(raw.secondaries ?? [])]
  return all.map((p) => {
    const tier = p.tiers?.[p.tiers.length - 1]
    return {
      name: p.profession?.name ?? 'Unknown',
      current: tier?.skill_points ?? 0,
      max: tier?.max_skill_points ?? 0,
    }
  })
}

export function mapSpecializations(raw: BlizzardSpecializations): CharacterProfile['talentTrees'] {
  const trees: CharacterProfile['talentTrees'] = []
  const groups = raw.specialization_groups ?? []
  for (const g of groups) {
    const specName = g.specialization?.name ?? g.trees?.[0]?.name ?? 'Specialization'
    const loadouts: string[] = []
    for (const l of g.loadouts ?? []) {
      if (l.talent_loadout_name) loadouts.push(l.talent_loadout_name)
      else if (l.build_summary) loadouts.push(l.build_summary)
    }
    for (const tree of g.trees ?? []) {
      for (const l of tree.talent_loadouts ?? []) {
        if (l.talent_loadout_name) loadouts.push(l.talent_loadout_name)
      }
    }
    trees.push({ specName, loadouts })
  }
  if (trees.length === 0 && raw.specializations) {
    for (const s of raw.specializations) {
      const loadouts = (s.talent_loadouts ?? [])
        .map((l) => l.talent_loadout_name ?? l.build_summary ?? '')
        .filter(Boolean)
      trees.push({ specName: s.specialization?.name ?? 'Spec', loadouts })
    }
  }
  return trees
}

const STAT_WHITELIST = [
  'strength',
  'agility',
  'stamina',
  'intellect',
  'spirit',
  'armor',
  'damage',
  'health',
  'mana',
]

export function mapStatistics(raw: BlizzardStatistics): Record<string, number> {
  const out: Record<string, number> = {}
  for (const cat of raw.categories ?? []) {
    for (const sub of cat.sub_categories ?? []) {
      for (const stat of sub.statistics ?? []) {
        const name = stat.display?.name ?? stat.description ?? ''
        const key = name.toLowerCase()
        if (STAT_WHITELIST.some((w) => key.includes(w)) && stat.quantity != null) {
          out[name] = stat.quantity
        }
      }
    }
  }
  return out
}

export function mapMedia(raw: BlizzardCharacterMedia): { portrait: string | null; render: string | null } {
  let portrait: string | null = null
  let render: string | null = null
  for (const asset of raw.assets ?? []) {
    if (asset.key === 'avatar') portrait = asset.value
    if (asset.key === 'main-raw' || asset.key === 'main') render = asset.value
  }
  return { portrait, render }
}

export function mapPvp(raw: BlizzardPvpSummary): number {
  return raw.honorable_kills ?? 0
}

export function mapQuests(raw: BlizzardQuestsCompleted): number[] {
  return (raw.quests ?? []).map((q) => q.id)
}

export function assembleProfile(
  slug: string,
  displayName: string,
  character: BlizzardCharacter,
  equipment: EquippedItem[],
  media: { portrait: string | null; render: string | null },
  professions: CharacterProfile['professions'],
  talentTrees: CharacterProfile['talentTrees'],
  statistics: Record<string, number>,
  honorableKills: number,
  completedQuestIds: number[],
): CharacterProfile {
  const gear = computeGearLevel(equipment)
  return {
    slug,
    displayName,
    id: character.id,
    faction: (character.faction?.type as FactionType) ?? null,
    factionName: character.faction?.name ?? '',
    race: character.race?.name ?? '',
    className: character.character_class?.name ?? '',
    level: character.level ?? 0,
    experience: character.experience ?? 0,
    guildName: character.guild?.name ?? null,
    lastLogin: character.last_login_timestamp ?? null,
    activeSpec: character.active_spec?.name ?? talentTrees[0]?.specName ?? null,
    portraitUrl: media.portrait,
    renderUrl: media.render,
    equipment,
    gearLevel: gear.average,
    professions,
    talentTrees,
    statistics,
    honorableKills,
    completedQuestIds,
  }
}