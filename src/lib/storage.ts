const TOKEN_KEY = 'wowforever.bnet.token'
const CHARACTERS_KEY = 'wowforever.characters'
const ACTIVE_CHAR_KEY = 'wowforever.activeCharacter'
const PARTY_KEY = 'wowforever.party'

export function getStoredToken(): string {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? ''
  } catch {
    return ''
  }
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function getStoredCharacters(): string[] {
  try {
    const raw = localStorage.getItem(CHARACTERS_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

export function setStoredCharacters(chars: string[]): void {
  localStorage.setItem(CHARACTERS_KEY, JSON.stringify(chars))
}

export function getActiveCharacter(): string {
  return localStorage.getItem(ACTIVE_CHAR_KEY) ?? ''
}

export function setActiveCharacter(name: string): void {
  localStorage.setItem(ACTIVE_CHAR_KEY, name)
}

export interface PartySlot {
  displayName: string
}

export function getPartySlots(): PartySlot[] {
  try {
    const raw = localStorage.getItem(PARTY_KEY)
    if (raw) return JSON.parse(raw) as PartySlot[]
  } catch {
    /* ignore */
  }
  return [{ displayName: '' }, { displayName: '' }, { displayName: '' }, { displayName: '' }]
}

export function setPartySlots(slots: PartySlot[]): void {
  localStorage.setItem(PARTY_KEY, JSON.stringify(slots))
}