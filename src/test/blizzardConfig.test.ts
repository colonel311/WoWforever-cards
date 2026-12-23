import { describe, expect, it } from 'vitest'
import {
  buildCharacterProfilePath,
  buildCharacterProfileUrl,
  FOREVER_API_SMOKE_SLUG,
  getRegionConfig,
} from '../api/regionConfig'

describe('blizzard Forever profile URLs', () => {
  it('builds realmless character summary path', () => {
    expect(buildCharacterProfilePath('daxan-windfury')).toBe(
      `/profile/wow/character/daxan-windfury?namespace=${getRegionConfig('us').profileNamespace}&locale=en_US`,
    )
  })

  it('builds equipment subpath', () => {
    expect(buildCharacterProfilePath('mary-jane-smith', 'equipment')).toContain(
      '/profile/wow/character/mary-jane-smith/equipment',
    )
    expect(buildCharacterProfilePath('mary-jane-smith', 'equipment')).toContain(
      `namespace=${getRegionConfig('us').profileNamespace}`,
    )
  })

  it('builds full URL for README smoke tests', () => {
    const url = buildCharacterProfileUrl(FOREVER_API_SMOKE_SLUG)
    expect(url).toMatch(/^https:\/\/us\.api\.blizzard\.com\/profile\/wow\/character\//)
    expect(url).toContain('profile-forever-us')
  })
})