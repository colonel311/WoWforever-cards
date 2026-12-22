import { describe, expect, it } from 'vitest'
import { nameToSlug } from '../lib/slug'

describe('nameToSlug', () => {
  it('lowercases and hyphenates', () => {
    expect(nameToSlug('Thrall Son')).toBe('thrall-son')
    expect(nameToSlug('  Daxan  Windfury ')).toBe('daxan-windfury')
    expect(nameToSlug('Mary Jane Smith')).toBe('mary-jane-smith')
    expect(nameToSlug("O'Brien Mac")).toBe('obrien-mac')
  })

  it('rejects single names', () => {
    expect(nameToSlug('Thrall')).toBeNull()
  })
})