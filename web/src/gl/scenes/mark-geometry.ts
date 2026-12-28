import { BufferAttribute, BufferGeometry, ExtrudeGeometry, Shape, ShapeGeometry } from 'three'
import { MARK_POINTS } from '@/components/brand/logo-paths'

export type Point = readonly [number, number]
const HEIGHT = 802.9
/** Logo corners scaled so that the symbol is exactly 1 unit high. */
export const UNIT_POINTS: Point[] = MARK_POINTS.map(([x, y]) => [x / HEIGHT, y / HEIGHT])

/** Signed area, positive when the corners run counter-clockwise. */
export const area = (points: Point[]) =>
  points.reduce((sum, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length]!
    return sum + (x * ny - nx * y) / 2
  }, 0)

/** Moves every edge outward by distance and joins the corners again. */
export function offsetOutline(points: Point[], distance: number): Point[] {
  const sign = Math.sign(area(points))
  const lines = points.map(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length]!
    const length = Math.hypot(nx - x, ny - y)
    const direction = { x: (nx - x) / length, y: (ny - y) / length }
    return { x: x + direction.y * distance * sign, y: y - direction.x * distance * sign, direction }
  })
  return lines.map((line, i) => {
    const before = lines[(i + lines.length - 1) % lines.length]!
    const cross = before.direction.x * line.direction.y - before.direction.y * line.direction.x
    const t = ((line.x - before.x) * line.direction.y - (line.y - before.y) * line.direction.x) / cross
    return [before.x + before.direction.x * t, before.y + before.direction.y * t] as const
  })
}

export const toShape = (points: Point[]) => {
  const shape = new Shape()
  points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
  shape.closePath()
  return shape
}

export const DEPTH = 0.17
export function bodyGeometry() {
  const geometry = new ExtrudeGeometry(toShape(offsetOutline(UNIT_POINTS, -0.006)), {
    depth: DEPTH,
    bevelEnabled: true,
    bevelSize: 0.006,
    bevelThickness: 0.008,
    bevelSegments: 2,
  })
  geometry.translate(0, 0, -DEPTH - 0.012)
  return geometry
}
export const faceGeometry = () => new ShapeGeometry(toShape(UNIT_POINTS))

/** A thin flat strip around the logo, or another outline, with the attribute "along" from 0 to 1. */
export function ledGeometry(gap = 0.012, width = 0.009, outline: Point[] = UNIT_POINTS) {
  const inner = offsetOutline(outline, gap)
  const outer = offsetOutline(outline, gap + width)
  const lengths = inner.map(([x, y], i) => {
    const [nx, ny] = inner[(i + 1) % inner.length]!
    return Math.hypot(nx - x, ny - y)
  })
  const total = lengths.reduce((sum, length) => sum + length, 0)
  const position: number[] = []
  const along: number[] = []
  let walked = 0
  inner.forEach((a, i) => {
    const j = (i + 1) % inner.length
    const [b, c, d] = [inner[j]!, outer[j]!, outer[i]!]
    const from = walked / total
    walked += lengths[i]!
    const to = walked / total
    for (const [point, value] of [
      [a, from],
      [b, to],
      [c, to],
      [a, from],
      [c, to],
      [d, from],
    ] as Array<[Point, number]>) {
      position.push(point[0], point[1], 0)
      along.push(value)
    }
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3))
  geometry.setAttribute('along', new BufferAttribute(new Float32Array(along), 1))
  return geometry
}

/** Small repeatable random numbers, so every visitor and every test sees the same arrangement. */
export function seeded(seed: number) {
  let state = seed
  return () => (state = (state * 16807) % 2147483647) / 2147483647
}

const inside = (x: number, y: number) => {
  let result = false
  for (let i = 0, before = UNIT_POINTS.length - 1; i < UNIT_POINTS.length; before = i++) {
    const a = UNIT_POINTS[i]!
    const b = UNIT_POINTS[before]!
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) result = !result
  }
  return result
}

/** Points spread evenly over the logo, a little thicker along its outline so the shape stays crisp. */
export function markParticles(count: number): MarkParticles {
  // Two scenes use the same particles, and scrolling back needs them again.
  if (!known.has(count)) known.set(count, createParticles(count))
  return known.get(count)!
}
/** The same dots for drawing the logo alone. */
export function logoParticles(count: number): MarkParticles {
  if (!sorted.has(count)) {
    const { position, extra } = markParticles(count)
    sorted.set(count, sortByPlace(position, extra))
  }
  return sorted.get(count)!
}
const sorted = new Map<number, MarkParticles>()

/** Position on a line that visits neighbours one after the other (Morton order). */
function placeOnLine(x: number, y: number) {
  const spread = (value: number) => {
    let v = Math.min(255, Math.max(0, Math.floor((value + 0.55) * 232)))
    v = (v | (v << 4)) & 0x0f0f
    v = (v | (v << 2)) & 0x3333
    return (v | (v << 1)) & 0x5555
  }
  return spread(x) | (spread(y) << 1)
}
/**
 * The graphics chip works in small tiles. Drawing neighbours together is several times faster than drawing the same
 * dots in random order, and looks the same because their light simply adds up.
 */
function sortByPlace(position: Float32Array, extra: Float32Array): MarkParticles {
  const count = position.length / 3
  const place = new Uint32Array(count)
  for (let i = 0; i < count; i++) place[i] = placeOnLine(position[i * 3]!, position[i * 3 + 1]!)
  // Counting sort: 65536 places, no comparisons.
  const starts = new Uint32Array(65537)
  for (let i = 0; i < count; i++) starts[place[i]! + 1]!++
  for (let i = 0; i < 65536; i++) starts[i + 1]! += starts[i]!
  const result = { position: new Float32Array(count * 3), extra: new Float32Array(count * 4) }
  for (let i = 0; i < count; i++) {
    const to = starts[place[i]!]!++
    for (let k = 0; k < 3; k++) result.position[to * 3 + k] = position[i * 3 + k]!
    for (let k = 0; k < 4; k++) result.extra[to * 4 + k] = extra[i * 4 + k]!
  }
  return result
}

type MarkParticles = { position: Float32Array; extra: Float32Array }
const known = new Map<number, MarkParticles>()

function createParticles(count: number, depth = 0.09): MarkParticles {
  const random = seeded(11)
  const position = new Float32Array(count * 3)
  const extra = new Float32Array(count * 4)
  const lengths = UNIT_POINTS.map(([x, y], i) => {
    const [nx, ny] = UNIT_POINTS[(i + 1) % UNIT_POINTS.length]!
    return Math.hypot(nx - x, ny - y)
  })
  const total = lengths.reduce((sum, length) => sum + length, 0)
  for (let i = 0; i < count; i++) {
    let x = 0
    let y = 0
    if (i % 4 === 0) {
      let along = random() * total
      const edge = Math.max(
        0,
        lengths.findIndex((length) => (along -= length) <= 0),
      )
      const [ax, ay] = UNIT_POINTS[edge]!
      const [bx, by] = UNIT_POINTS[(edge + 1) % UNIT_POINTS.length]!
      const t = random()
      x = ax + (bx - ax) * t
      y = ay + (by - ay) * t
    } else {
      do {
        x = (random() - 0.5) * 0.82
        y = (random() - 0.5) * 1.01
      } while (!inside(x, y))
    }
    position[i * 3] = x
    position[i * 3 + 1] = y
    position[i * 3 + 2] = (random() - 0.5) * depth
    for (let k = 0; k < 4; k++) extra[i * 4 + k] = random()
  }
  return { position, extra }
}
