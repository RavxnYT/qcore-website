import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import { BRACKET_LINES } from '@/lib/bracket-lines'
import { BALL, rack } from '../lounge/plan'
import { ballAt, BREAK, BREAK_ENDS, CUSHION, pathOf, POCKETS, smallestGap, wayAt } from './recording'
import { cueAt, HIT, shotAt, STILL, straightAt, tableAt, timeAt } from './timeline'
import { LINE_OF, trails } from './trails'

/** Every millisecond, and in the first half second after the hit every tenth of it. */
const moments = [
  ...Array.from({ length: Math.ceil(BREAK_ENDS * 1000) + 1 }, (_, i) => i / 1000),
  ...Array.from({ length: 5000 }, (_, i) => i / 10_000),
]

describe('the recorded break (M4-05)', () => {
  it('is smaller than 150 KB', () => {
    expect(fs.statSync('src/gl/scenes/break/recording.json').size).toBeLessThan(150 * 1024)
  })
  it('no ball ever overlaps another', () => {
    expect(Math.min(...moments.map(smallestGap))).toBeGreaterThan(0)
  })
  it('no ball leaves the table or lies over a pocket', () => {
    for (const time of moments)
      BREAK.forEach((_, ball) => {
        const { x, z } = ballAt(ball, time)
        if (Math.abs(x) > CUSHION.x - BALL + 1e-5 || Math.abs(z) > CUSHION.z - BALL + 1e-5)
          throw new Error(`Ball ${ball} is inside a cushion at ${time} s`)
        for (const pocket of POCKETS)
          if (Math.hypot(x - pocket.x, z - pocket.z) < pocket.r + BALL)
            throw new Error(`Ball ${ball} touches a pocket at ${time} s`)
      })
  })
  it('begins with the rack at the end of the lounge tour, and nothing jumps', () => {
    for (const { x, z, number } of rack()) {
      const start = ballAt(number, 0)
      expect(Math.hypot(start.x - x, start.z - z)).toBeLessThan(0.007)
    }
    BREAK.forEach((pieces, ball) =>
      pieces.slice(1).forEach(({ from }) => {
        const [before, after] = [ballAt(ball, from - 1e-9), ballAt(ball, from)]
        expect(Math.hypot(before.x - after.x, before.z - after.z)).toBeLessThan(1e-4)
      }),
    )
  })
  it('every ball moves, and lies still at the end', () => {
    BREAK.forEach((_, ball) => {
      expect(pathOf(ball).length).toBeGreaterThan(0.25)
      const [end, later] = [ballAt(ball, BREAK_ENDS), ballAt(ball, 60)]
      expect(Math.hypot(end.x - later.x, end.z - later.z)).toBeLessThan(1e-4)
    })
  })
})

describe('trails and bracket', () => {
  it('gives every numbered ball its own line, and the 8 the line of the winner', () => {
    expect(BRACKET_LINES).toHaveLength(15)
    expect(LINE_OF[0]).toBeNull()
    expect(new Set(LINE_OF.slice(1)).size).toBe(15)
    expect(LINE_OF[8]).toBe(14)
  })
  it('the lines meet each other: two of a round end where the next one begins', () => {
    BRACKET_LINES.slice(0, 14).forEach(({ round, points }) => {
      const end = points.at(-1)!
      const next = BRACKET_LINES.filter((line) => line.round === round + 1).map((line) => line.points[0]!)
      expect(next).toContainEqual(end)
    })
  })
  it('a trail ends exactly at its ball', () => {
    trails().forEach(({ ball, table, share }) => {
      const path = pathOf(ball)
      for (const time of [0.2, 0.5, 1.3, BREAK_ENDS]) {
        const way = wayAt(path, ball, time) / path.length
        const i = Math.max(
          1,
          share.findIndex((value) => value >= way - 1e-9),
        )
        const t = (way - share[i - 1]!) / (share[i]! - share[i - 1]!)
        const at = (axis: 'x' | 'y') => table[i - 1]![axis] + (table[i]![axis] - table[i - 1]![axis]) * t
        const { x, z } = ballAt(ball, time)
        expect(Math.hypot(at('x') - x, at('y') - z)).toBeLessThan(0.003)
      }
    })
  })
})

describe('the way through the chapter (M4-06)', () => {
  it('time only runs forward, and the rack waits until the hit', () => {
    expect(timeAt(0)).toBe(0)
    expect(timeAt(HIT)).toBe(0)
    expect(timeAt(STILL)).toBe(BREAK_ENDS)
    expect(timeAt(1)).toBe(BREAK_ENDS)
    for (let p = 0; p < 1; p += 0.01) expect(timeAt(p + 0.01)).toBeGreaterThanOrEqual(timeAt(p))
  })
  it('the cue touches the ball at the moment of the hit and not before', () => {
    for (let p = 0; p < HIT - 0.001; p += 0.001) expect(cueAt(p).gap).toBeGreaterThan(0)
    expect(cueAt(HIT - 1e-6).gap).toBeLessThan(0.0005)
    expect(cueAt(0.4).shown).toBe(0)
  })
  it('the lines begin after the balls have stopped, and all are in place before the end', () => {
    expect(straightAt(STILL, 0, 0)).toBe(0)
    expect(straightAt(0.88, 3, 1)).toBe(1)
    expect(tableAt(STILL)).toBe(1)
    expect(tableAt(0.88)).toBe(0)
  })
  it('the camera never jumps, and in the end shows the whole table on every screen', () => {
    for (const [width, height, free] of [
      [1440, 900, 900],
      [2560, 1080, 1080],
      [1024, 768, 768],
      [844, 390, 390],
      [768, 1024, 1024],
      [390, 750, 664],
      [320, 568, 500],
    ] as const) {
      let last = shotAt(0, width, height, free)
      for (let p = 0.002; p <= 1; p += 0.002) {
        const shot = shotAt(p, width, height, free)
        expect(Math.abs(shot.pitch - last.pitch)).toBeLessThan(0.03)
        expect(Math.abs(Math.log(shot.distance / last.distance))).toBeLessThan(0.03)
        last = shot
      }
      const view = 2 * Math.tan((17.5 * Math.PI) / 180) * last.distance
      const [across, along] = width < height ? [1.57, 2.84] : [2.84, 1.57]
      expect((across / view) * height).toBeLessThanOrEqual(width)
      expect((along / view) * height).toBeLessThanOrEqual(free - 80)
    }
  })
})
