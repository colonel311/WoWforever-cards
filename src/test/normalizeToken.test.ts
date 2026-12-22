import { describe, expect, it } from 'vitest'
import { normalizeAccessToken } from '../lib/normalizeToken'

describe('normalizeAccessToken', () => {
  it('strips Bearer prefix', () => {
    expect(normalizeAccessToken('Bearer abc.def')).toBe('abc.def')
  })

  it('trims whitespace', () => {
    expect(normalizeAccessToken('  tok  ')).toBe('tok')
  })
})