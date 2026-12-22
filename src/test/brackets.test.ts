import { describe, expect, it } from 'vitest'
import classicDungeons from '../data/classic-dungeons.json'

describe('dungeon brackets data', () => {
  it('has ordered level ranges', () => {
    for (const d of classicDungeons) {
      expect(d.minLevel).toBeLessThanOrEqual(d.maxLevel)
      expect(d.name.length).toBeGreaterThan(0)
    }
  })
})