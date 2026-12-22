import { beforeEach, describe, expect, it, vi } from 'vitest'
import { checkRefreshAllowed, clearRefreshLog, recordRefresh } from '../lib/refreshLimit'

describe('refresh limits', () => {
  beforeEach(() => {
    clearRefreshLog()
    vi.stubEnv('VITE_REFRESH_COOLDOWN_MS', '60000')
    vi.stubEnv('VITE_REFRESH_DAILY_MAX', '3')
  })

  it('allows first refresh', () => {
    expect(checkRefreshAllowed(1_000_000).allowed).toBe(true)
  })

  it('blocks during cooldown', () => {
    recordRefresh(1_000_000)
    const check = checkRefreshAllowed(1_030_000)
    expect(check.allowed).toBe(false)
    expect(check.reason).toMatch(/cooldown/i)
  })

  it('blocks after daily max', () => {
    recordRefresh(1_000_000)
    recordRefresh(1_200_000)
    recordRefresh(1_400_000)
    const check = checkRefreshAllowed(2_000_000)
    expect(check.allowed).toBe(false)
    expect(check.reason).toMatch(/Daily refresh limit/)
  })
})