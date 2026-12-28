import { describe, expect, it } from 'vitest'
import { loungeProgress, spanOf } from '@/motion/scroll-state'
import { coverDistance, deskCamera, FOV, pictureFit, pull, SCREEN, screenOn, SWITCH } from './path'

const half = Math.tan((FOV * Math.PI) / 360)
const ASPECTS = { phone: 390 / 844, tablet: 768 / 1024, laptop: 1.6, wide: 16 / 9, ultrawide: 32 / 9 }

describe('zoom into the monitor', () => {
  it.each(Object.entries(ASPECTS))(
    'on a %s the screen covers the whole view before the switch',
    (_, aspect) => {
      const { position, shift, distance } = deskCamera(SWITCH, aspect)
      expect(2 * half * distance).toBeLessThan(SCREEN.height)
      expect(2 * half * distance * aspect).toBeLessThan(SCREEN.width)
      // Straight in front of the screen, without sideways shift.
      expect(position[0]).toBeCloseTo(SCREEN.x, 5)
      expect(position[1]).toBeCloseTo(SCREEN.y, 5)
      expect(shift).toBe(0)
      expect([pull(SWITCH), screenOn(SWITCH), pictureFit(SWITCH)]).toEqual([1, 1, 1])
    },
  )
  it('only ever moves closer, without jumps', () => {
    for (const aspect of Object.values(ASPECTS)) {
      const path = Array.from({ length: 201 }, (_, i) => deskCamera((i / 200) * SWITCH, aspect))
      path.forEach((step, i) => {
        const before = path[i - 1]
        if (!before) return
        expect(step.distance).toBeLessThanOrEqual(before.distance + 1e-9)
        expect(Math.hypot(...step.position.map((v, axis) => v - before.position[axis]!))).toBeLessThan(0.06)
      })
      expect(path[0]!.distance).toBeGreaterThan(coverDistance(aspect))
    }
  })
  it('starts still, with the logo floating and the screen in standby', () => {
    expect([pull(0), screenOn(0), pictureFit(0)]).toEqual([0, 0, 0])
  })
})

describe('walk into the lounge', () => {
  it('runs through both chapters without stopping between them', () => {
    const spans = [spanOf('c1', 0, 2500, 1000, true), spanOf('c2', 2500, 2300, 1000, true)]
    const values = Array.from({ length: 60 }, (_, i) => loungeProgress(spans, i * 100))
    expect(values[0]).toBe(0)
    expect(loungeProgress(spans, 3800)).toBe(1)
    const moving = values.filter((v) => v > 0 && v < 1)
    moving.forEach((v, i) => i && expect(v).toBeGreaterThan(moving[i - 1]!))
    expect(loungeProgress([], 500)).toBe(0)
  })
})
