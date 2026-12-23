import { describe, expect, it } from 'vitest'
import { CharacterNotFoundError, messageForAuth, messageForWrongNamespace } from '../api/errors'

describe('Blizzard API errors', () => {
  it('explains missing token on 404', () => {
    const err = new CharacterNotFoundError('thrall-son', '/profile/wow/character/thrall-son?namespace=profile-forever-us', {
      hintNoToken: true,
    })
    expect(err.message).toContain('No bearer token')
    expect(err.message).toContain('thrall-son')
  })

  it('distinguishes auth messages', () => {
    expect(messageForAuth(401, false)).toContain('Missing')
    expect(messageForAuth(401, true)).toContain('expired')
  })

  it('hints Forever namespace on 403', () => {
    const msg = messageForWrongNamespace(403)
    expect(msg).toContain('profile-forever-us')
    expect(msg).toContain('profile-us')
  })
})