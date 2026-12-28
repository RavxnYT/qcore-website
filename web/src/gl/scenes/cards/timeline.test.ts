import { describe, expect, it } from 'vitest'
import { cardsAt, currentCard, isSeen, poseOf, restOf } from './timeline'

const steps = Array.from({ length: 401 }, (_, i) => i / 400)

describe.each([1, 2, 3, 4, 6])('stack of %i cards', (count) => {
  it('starts with the first card and ends with the last', () => {
    expect(currentCard(cardsAt(0, count))).toBe(0)
    const end = cardsAt(1, count)
    expect(currentCard(end)).toBe(count - 1)
    expect(end.at(-1)).toEqual({ entered: 1, covered: 0 })
  })
  it('gives every card a moment alone and in place', () => {
    for (let i = 0; i < count; i++) {
      const cards = cardsAt(restOf(i, count), count)
      expect(cards.map(isSeen)).toEqual(cards.map((_, other) => other === i))
      expect(poseOf(cards[i]!, 900)).toMatchObject({ y: 0, scale: 1, tilt: 0, dim: 1 })
    }
  })
  it('never shows more than two cards or none', () => {
    for (const progress of steps) {
      const seen = cardsAt(progress, count).filter(isSeen).length
      expect(seen).toBeGreaterThanOrEqual(1)
      expect(seen).toBeLessThanOrEqual(2)
    }
  })
  it('moves without jumps', () => {
    for (let i = 0; i < count; i++) {
      const heights = steps.map((progress) => poseOf(cardsAt(progress, count)[i]!, 1).y)
      for (let k = 1; k < heights.length; k++)
        expect(Math.abs(heights[k]! - heights[k - 1]!)).toBeLessThan(0.05)
    }
  })
})

it('a covered card is completely behind the next one', () => {
  const pose = poseOf({ entered: 1, covered: 1 }, 1)
  // Its top edge, tilted away, stays below the top edge of a card that fills 85% of the screen.
  expect((0.85 / 2) * pose.scale * Math.cos(pose.tilt) - pose.y).toBeLessThan(0.85 / 2)
})
