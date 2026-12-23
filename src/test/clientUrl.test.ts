import { describe, expect, it } from 'vitest'
import { getCharacterSummaryRequestUrl } from '../api/client'

describe('character summary request URL', () => {
  it('uses single namespace query on US Forever', () => {
    const url = getCharacterSummaryRequestUrl('patrick-beefers', 'us')
    expect(url).toBe(
      'https://us.api.blizzard.com/profile/wow/character/patrick-beefers?namespace=profile-forever-us&locale=en_US',
    )
    expect(url.match(/namespace=/g)?.length).toBe(1)
  })
})