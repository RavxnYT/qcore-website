import { expect, it } from 'vitest'
import { spring } from './follow'

it('swings past the end once, then settles exactly', () => {
  const values = Array.from({ length: 101 }, (_, i) => spring(i / 100))
  expect(values[0]).toBeCloseTo(0, 5)
  expect(values.at(-1)).toBe(1)
  expect(Math.max(...values)).toBeGreaterThan(1.1)
  expect(Math.max(...values)).toBeLessThan(1.5)
  // Close to the end it rests.
  values.slice(70).forEach((value) => expect(Math.abs(value - 1)).toBeLessThan(0.01))
})
