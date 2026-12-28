import { describe, expect, it } from 'vitest'
import { chapterById } from '@/motion/chapters'
import { LEAD_UNTIL, SHAPE_PLACES, SHAPE_STOPS, shapesAt } from './timeline'

const { desktop, mobile } = chapterById('c3').lengthVh

describe.each([
  ['computer', desktop],
  ['phone', mobile],
])('Q, ball and crosshair on a %s', (_, length) => {
  /** Screens of scrolling during which a shape stands still. The owner asked for longer pauses. */
  const rest = (isWhole: (at: ReturnType<typeof shapesAt>) => boolean) => {
    const steps = Array.from({ length: 1001 }, (_, i) => i / 1000)
    return (steps.filter((p) => isWhole(shapesAt(1, p))).length / 1001) * (length / 100 - 1)
  }
  it('lets every shape rest for more than half a screen', () => {
    expect(rest((at) => at.toBall < 0.01)).toBeGreaterThan(0.6)
    expect(rest((at) => at.toBall > 0.99 && at.toCrosshair < 0.01)).toBeGreaterThan(0.8)
    expect(rest((at) => at.toCrosshair > 0.99)).toBeGreaterThan(0.8)
  })
})

it('shows each text only while its own shape can be recognised', () => {
  expect(shapesAt(1, LEAD_UNTIL).toBall).toBeLessThan(0.2)
  expect(shapesAt(1, SHAPE_STOPS[0].from + 0.045).toBall).toBeGreaterThan(0.9)
  expect(shapesAt(1, SHAPE_STOPS[0].to - 0.03).toCrosshair).toBeLessThan(0.2)
  expect(shapesAt(1, SHAPE_STOPS[1].from + 0.045).toCrosshair).toBeGreaterThan(0.9)
  SHAPE_PLACES.forEach((place, i) => {
    expect(place).toBeGreaterThan(SHAPE_STOPS[i]!.from)
    expect(place).toBeLessThan(SHAPE_STOPS[i]!.to)
  })
})
