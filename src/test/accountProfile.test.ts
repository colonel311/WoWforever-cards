import { describe, expect, it } from 'vitest'
import { parseAccountCharacters, slugFromHref } from '../api/accountProfile'

describe('account profile parsing', () => {
  it('extracts slug from Blizzard href', () => {
    const href =
      'https://us.api.blizzard.com/profile/wow/character/patrick-beefers?namespace=profile-forever-us'
    expect(slugFromHref(href)).toBe('patrick-beefers')
  })

  it('parses character list', () => {
    const chars = parseAccountCharacters({
      wow_accounts: [
        {
          characters: [
            {
              name: 'Patrick',
              surname: 'Beefers',
              character: {
                href: 'https://us.api.blizzard.com/profile/wow/character/patrick-beefers?namespace=profile-forever-us',
              },
            },
          ],
        },
      ],
    })
    expect(chars).toHaveLength(1)
    expect(chars[0].slug).toBe('patrick-beefers')
  })
})