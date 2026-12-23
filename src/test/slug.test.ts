import { describe, expect, it } from 'vitest'
import { nameToSlug, slugFromNameAndSurname } from '../lib/slug'

describe('nameToSlug', () => {
  it('lowercases and hyphenates', () => {
    expect(nameToSlug('Thrall Son')).toBe('thrall-son')
    expect(nameToSlug('  Daxan  Windfury ')).toBe('daxan-windfury')
    expect(nameToSlug('Mary Jane Smith')).toBe('mary-jane-smith')
    expect(nameToSlug("O'Brien Mac")).toBe('obrien-mac')
  })

  it('matches Blizzard name + surname fields', () => {
    expect(slugFromNameAndSurname('Daxan', 'Windfury')).toBe('daxan-windfury')
    expect(slugFromNameAndSurname('Mary Jane', 'Smith')).toBe('mary-jane-smith')
  })

  it('rejects single names', () => {
    expect(nameToSlug('Thrall')).toBeNull()
  })

  it('matches Patrick Beefers Forever slug', () => {
    expect(nameToSlug('Patrick Beefers')).toBe('patrick-beefers')
  })
})