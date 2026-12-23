export type FactionType = 'ALLIANCE' | 'HORDE'

export interface BlizzardFaction {
  type: FactionType
  name: string
}

export interface BlizzardCharacter {
  id: number
  name: string
  surname?: string
  faction?: BlizzardFaction
  race?: { name: string; id: number }
  character_class?: { name: string; id: number }
  level?: number
  experience?: number
  guild?: { name: string; id: number; slug?: string }
  last_login_timestamp?: number
  average_item_level?: number
  active_spec?: { name: string }
  specializations?: { href: string }
}

/** Row-level item fields match retail/Forever equipment summaries; `item` is often id/key only. */
export interface BlizzardItemReference {
  id?: number
  key?: { href: string }
  name?: string
  quality?: { type: string; name?: string }
  level?: { value: number; display_string?: string }
  requirements?: { level?: { value: number; display_string?: string } }
}

export interface BlizzardEquipmentSlot {
  slot: { type: string; name: string }
  name?: string
  quality?: { type: string; name?: string }
  level?: { value: number; display_string?: string }
  requirements?: { level?: { value: number; display_string?: string } }
  item?: BlizzardItemReference
  enchantments?: unknown[]
}

export interface BlizzardEquipment {
  equipped_items: BlizzardEquipmentSlot[]
}

export interface BlizzardProfessionTier {
  skill_points?: number
  max_skill_points?: number
}

export interface BlizzardProfession {
  profession: { name: string; id: number }
  tiers: BlizzardProfessionTier[]
}

export interface BlizzardProfessions {
  primaries?: BlizzardProfession[]
  secondaries?: BlizzardProfession[]
}

export interface BlizzardTalentLoadout {
  talent_loadout_name?: string
  is_active?: boolean
  build_summary?: string
}

export interface BlizzardSpecializationTree {
  name?: string
  talent_loadouts?: BlizzardTalentLoadout[]
}

export interface BlizzardSpecializations {
  specializations?: Array<{
    specialization?: { name: string }
    talent_loadouts?: BlizzardTalentLoadout[]
  }>
  specialization_groups?: Array<{
    specialization?: { name: string }
    loadouts?: BlizzardTalentLoadout[]
    trees?: BlizzardSpecializationTree[]
  }>
}

export interface BlizzardStatistic {
  quantity?: number
  description?: string
  display?: { name: string; id: number }
  category?: { name: string }
}

export interface BlizzardStatistics {
  categories?: Array<{ name: string; sub_categories?: Array<{ name: string; statistics: BlizzardStatistic[] }> }>
}

export interface BlizzardCharacterMedia {
  assets?: Array<{ key: string; value: string }>
}

export interface BlizzardPvpBracket {
  bracket?: { id: number; type: string }
  rating?: number
  season_match_statistics?: { won: number; lost: number }
}

export interface BlizzardPvpSummary {
  honorable_kills?: number
  brackets?: BlizzardPvpBracket[]
}

export interface BlizzardQuestsCompleted {
  quests?: Array<{ id: number; title?: string }>
}

export interface EquippedItem {
  slot: string
  slotLabel: string
  name?: string
  quality?: string
  itemLevel?: number
  requiredLevel?: number
}

export interface CharacterProfile {
  slug: string
  displayName: string
  id: number
  faction: FactionType | null
  factionName: string
  race: string
  className: string
  level: number
  experience: number
  guildName: string | null
  lastLogin: number | null
  activeSpec: string | null
  portraitUrl: string | null
  renderUrl: string | null
  equipment: EquippedItem[]
  gearLevel: number | null
  professions: Array<{ name: string; current: number; max: number }>
  talentTrees: Array<{ specName: string; loadouts: string[] }>
  statistics: Record<string, number>
  honorableKills: number
  completedQuestIds: number[]
  notFound?: boolean
  error?: string
}

export { ApiAuthError, CharacterNotFoundError } from './errors'