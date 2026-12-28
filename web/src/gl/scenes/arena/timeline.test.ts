import { describe, expect, it } from 'vitest'
import { arenaAt, arenaPlace } from './timeline'

describe.each([1, 2, 5, 7])('the way through %i games', (count) => {
  const steps = Array.from({ length: 1001 }, (_, i) => i / 1000)
  it('starts at the first and ends at the last', () => {
    expect(arenaAt(0, count)).toBe(0)
    expect(arenaAt(1, count)).toBe(count - 1)
  })
  it('stands still at every game', () => {
    for (let i = 0; i < count; i++)
      for (const shift of [-0.3, 0, 0.3])
        expect(arenaAt(arenaPlace(i, count) + shift / (count * 2 - 1), count)).toBeCloseTo(i, 5)
  })
  it('only goes forward, without jumps', () => {
    steps.slice(1).forEach((p, i) => {
      const step = arenaAt(p, count) - arenaAt(steps[i]!, count)
      expect(step).toBeGreaterThanOrEqual(0)
      expect(step).toBeLessThan(0.03)
    })
  })
})
