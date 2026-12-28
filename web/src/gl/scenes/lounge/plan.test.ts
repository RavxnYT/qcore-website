import { describe, expect, it } from 'vitest'
import { loungeProgress, spanOf } from '@/motion/scroll-state'
import {
  BEFORE_PIN,
  BILLIARDS,
  cameraAt,
  EYE,
  HALL,
  HERO_TABLE,
  PASSAGE,
  PC_HALL,
  rack,
  ROUTE,
  ROWS,
  SEAT,
  seats,
  SEATS_PER_SIDE,
  SIGN,
  TABLE,
  TABLES,
  type Vec3,
} from './plan'

const steps = Array.from({ length: 2001 }, (_, i) => cameraAt(i / 2000))
const inside = ([x, y, z]: Vec3, { min, max }: typeof HALL, margin: number) =>
  x > min[0] + margin &&
  x < max[0] - margin &&
  y > min[1] + margin &&
  y < max[1] - margin &&
  z > min[2] + margin &&
  z < max[2] - margin

describe('camera route through the lounge', () => {
  it('stays in the rooms and changes rooms only through the openings', () => {
    const outside = steps.filter(({ position }) => {
      const [x, y, z] = position
      if ([HALL, PC_HALL, BILLIARDS].some((room) => inside(position, room, 0.3))) return false
      // Through the opening of the Q: it is 36 cm high and 80 cm wide.
      const throughSign =
        Math.abs(z + 7.9) < 0.75 &&
        Math.abs(x) < 0.05 &&
        Math.abs(y - (SIGN.center[1] + EYE * SIGN.height)) < 0.08
      const throughPassage =
        Math.abs(x - PC_HALL.max[0]) < 0.35 &&
        z > PASSAGE.from + 0.8 &&
        z < PASSAGE.to - 0.8 &&
        y < PASSAGE.height - 0.5
      return !throughSign && !throughPassage
    })
    expect(outside.map(({ position }) => position.map((v) => v.toFixed(2)).join(' '))).toEqual([])
  })
  it('never touches desks, chairs or tables', () => {
    const hits = steps.filter(({ position: [x, y, z] }) => {
      const desk = ROWS.some(({ z: row, sides }) =>
        sides.some((side) => {
          const from = SEAT.first - SEAT.spacing / 2 - 0.35
          return (
            x * side > from &&
            x * side < from + SEATS_PER_SIDE * SEAT.spacing + 0.7 &&
            z > row - 0.75 &&
            z < row + 1.35
          )
        }),
      )
      const table = TABLES.some(
        (t) =>
          Math.abs(x - t.x) < TABLE.length / 2 + 0.2 && Math.abs(z - t.z) < TABLE.width / 2 + 0.2 && y < 1.0,
      )
      return (desk && y < 1.7) || table
    })
    expect(hits).toEqual([])
  })
  it('moves smoothly, without jumps in place or direction', () => {
    const direction = ({ position, look }: (typeof steps)[number]) => {
      const d = look.map((v, i) => v - position[i]!)
      const length = Math.hypot(...d)
      return d.map((v) => v / length)
    }
    for (let i = 1; i < steps.length; i++) {
      const [a, b] = [steps[i - 1]!, steps[i]!]
      expect(Math.hypot(...b.position.map((v, axis) => v - a.position[axis]!))).toBeLessThan(0.06)
      const dot = direction(a).reduce((sum, v, axis) => sum + v * direction(b)[axis]!, 0)
      expect(Math.acos(Math.min(1, dot)) * (180 / Math.PI)).toBeLessThan(0.9)
    }
  })
  it('keys are in order and the tour ends in front of the hero table', () => {
    expect(ROUTE.every((key, i) => i === 0 || key.at > ROUTE[i - 1]!.at)).toBe(true)
    const { position } = cameraAt(1)
    expect(HERO_TABLE.x - TABLE.length / 2 - position[0]).toBeGreaterThan(0.2)
  })
})

describe('lounge plan', () => {
  it('has 24 seats and a legal rack', () => {
    expect(seats).toHaveLength(24)
    const balls = rack()
    expect(balls.map((ball) => ball.number).sort((a, b) => a - b)).toEqual(
      Array.from({ length: 16 }, (_, i) => i),
    )
    // The 8 lies in the middle, and no two balls overlap.
    expect(balls[5]).toMatchObject({ number: 8, z: 0 })
    balls.forEach((a, i) =>
      balls.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.0571)),
    )
  })
  it('the walk reaches the pinned part at the same point on every device', () => {
    for (const [c1, c2] of [
      [2500, 5000],
      [1600, 2800],
    ] as const) {
      const spans = [spanOf('c1', 0, c1, 1000, true), spanOf('c2', c1, c2, 1000, true)]
      expect(loungeProgress(spans, c1)).toBeCloseTo(BEFORE_PIN, 5)
      expect(loungeProgress(spans, c1 + c2 - 1000)).toBe(1)
    }
  })
})
