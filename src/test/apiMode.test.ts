import { describe, expect, it, vi, afterEach } from 'vitest'
import { isHostedApi } from '../lib/apiMode'

describe('apiMode', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('detects hosted API when VITE_API_BASE is set', () => {
    vi.stubEnv('VITE_API_BASE', 'http://localhost:8787')
    expect(isHostedApi()).toBe(true)
  })
})