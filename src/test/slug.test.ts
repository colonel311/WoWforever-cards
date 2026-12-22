import { describe, expect, it } from 'vitest'
import { nameToSlug } from '../lib/slug'

describe('nameToSlug', () => {
  it('lowercases and hyphenates', () => {
    expect(nameToSlug('Thrall Son')).toBe('thrall-son')
    expect(nameToSlug('  Daxan  Windfury ')).toBe('daxan-windfury')
  })

  it('rejects single names', () => {
    expect(nameToSlug('Thrall')).toBeNull()
  })
})