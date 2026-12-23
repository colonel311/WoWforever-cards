import { describe, expect, it } from 'vitest'
import { buildAuthorizeUrlForTest, BNET_OAUTH_SCOPE } from '../lib/bnetOAuth'

describe('Battle.net OAuth URLs', () => {
  it('builds authorize URL with PKCE and wow.profile scope', () => {
    const url = buildAuthorizeUrlForTest(
      'test-client-id',
      'https://colonel311.github.io/WoWforever-cards/oauth/callback',
      'state-abc',
      'challenge-xyz',
    )
    expect(url).toContain('https://oauth.battle.net/authorize')
    expect(url).toContain('client_id=test-client-id')
    expect(url).toContain(encodeURIComponent('https://colonel311.github.io/WoWforever-cards/oauth/callback'))
    expect(url).toContain(`scope=${BNET_OAUTH_SCOPE}`)
    expect(url).toContain('code_challenge=challenge-xyz')
    expect(url).toContain('code_challenge_method=S256')
    expect(url).toContain('state=state-abc')
  })
})