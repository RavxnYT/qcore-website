import { describe, expect, it } from 'vitest'
import { ballPaint, ballParticles, CROSSHAIR, crosshairParticles, shapeParticles } from './points'
import { BALL_RADIUS } from './ball'
import { SHAPE_STOPS, shapesAt } from './timeline'

const COUNT = 12_000
const triples = (array: Float32Array) =>
  Array.from(
    { length: array.length / 3 },
    (_, i) => [array[i * 3]!, array[i * 3 + 1]!, array[i * 3 + 2]!] as const,
  )

describe('billiard ball', () => {
  it('is a ball with a white field and an 8 on the front', () => {
    const { position, paint } = ballParticles(COUNT)
    expect(triples(position).every(([x, y, z]) => Math.abs(Math.hypot(x, y, z) - BALL_RADIUS) < 0.001)).toBe(
      true,
    )
    const share = (kind: number) => paint.filter((value) => value === kind).length / COUNT
    // Enough particles for the number, even at the lowest quality.
    expect(share(1)).toBeGreaterThan(0.12)
    expect(share(2)).toBeGreaterThan(0.065)
    // Both holes of the 8 are white, the line between them is not, and the back of the ball is plain.
    const [x, y] = [0.06, 0.1]
    expect([ballPaint(x, y + 0.058, 0.4), ballPaint(x, y - 0.056, 0.4)]).toEqual([1, 1])
    expect([ballPaint(x, y + 0.008, 0.4), ballPaint(x, y, -0.4)]).toEqual([2, 0])
  })
})

describe('crosshair', () => {
  it('has a ring, four arms with a gap, and a dot', () => {
    const points = triples(crosshairParticles(COUNT)).map(([x, y]) => ({ r: Math.hypot(x, y), x, y }))
    expect(points.every(({ r }) => r <= CROSSHAIR.to + 0.02)).toBe(true)
    expect(points.filter(({ r }) => r < CROSSHAIR.dot * 1.01).length).toBeGreaterThan(100)
    expect(points.filter(({ r }) => r > CROSSHAIR.dot * 1.05 && r < CROSSHAIR.from * 0.98)).toHaveLength(0)
    for (const [sx, sy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const)
      expect(
        points.filter(({ x, y }) => x * sx + y * sy > 0.42 && Math.abs(x * sy + y * sx) < 0.02).length,
      ).toBeGreaterThan(240)
  })
})

describe('order of the shapes', () => {
  it('is the same for all visitors and gives every shape its own quiet moment', () => {
    expect(shapeParticles(500)).toEqual(shapeParticles(500))
    expect(shapesAt(1, 0)).toMatchObject({ gather: 1, toBall: 0, toCrosshair: 0 })
    expect(shapesAt(1, 0.48)).toMatchObject({ toBall: 1, toCrosshair: 0 })
    expect(shapesAt(1, 0.9)).toMatchObject({ toBall: 1, toCrosshair: 1 })
    const [ball, crosshair] = SHAPE_STOPS
    expect(ball.from).toBeLessThan(0.4)
    expect(ball.to).toBeLessThan(crosshair.from)
  })
})
