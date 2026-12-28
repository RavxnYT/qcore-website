import { markParticles, seeded } from '../mark-geometry'

/**
 * The three shapes of C3, made of the same particles (F19). All are at most 1 unit high and centred.
 * paint: 0 = body of the ball, 1 = its white field, 2 = the number on it.
 */
export const BALL_RADIUS = 0.43
/** The number field faces the viewer, a little above the middle, like on a real ball. */
const DISC = { x: 0.06, y: 0.1, radius: 0.225 }
const EIGHT = [
  { y: 0.058, radius: 0.056 },
  { y: -0.056, radius: 0.07 },
]
const STROKE = 0.021

/** What is printed on the ball at a point of its surface. The front is z > 0. */
export function ballPaint(x: number, y: number, z: number) {
  if (z <= 0) return 0
  const [dx, dy] = [x - DISC.x, y - DISC.y]
  if (Math.hypot(dx, dy) > DISC.radius) return 0
  return EIGHT.some((circle) => Math.abs(Math.hypot(dx, dy - circle.y) - circle.radius) < STROKE) ? 2 : 1
}

/** A third of the particles goes to the printed field, so the 8 stays sharp even with few particles. */
export function ballParticles(count: number) {
  const random = seeded(23)
  const position = new Float32Array(count * 3)
  const paint = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2
    let point: [number, number, number]
    if (i % 3 === 0) {
      const r = Math.sqrt(random()) * DISC.radius
      const [x, y] = [DISC.x + Math.cos(angle) * r, DISC.y + Math.sin(angle) * r]
      point = [x, y, Math.sqrt(Math.max(0, BALL_RADIUS ** 2 - x * x - y * y))]
    } else {
      const up = random() * 2 - 1
      const flat = Math.sqrt(1 - up * up)
      point = [Math.cos(angle) * flat * BALL_RADIUS, up * BALL_RADIUS, Math.sin(angle) * flat * BALL_RADIUS]
    }
    position.set(point, i * 3)
    paint[i] = ballPaint(...point)
  }
  return { position, paint }
}

export const CROSSHAIR = { ring: 0.33, ringWidth: 0.022, from: 0.17, to: 0.5, width: 0.026, dot: 0.026 }

/** Ring, four lines with a gap in the middle, and a dot. */
export function crosshairParticles(count: number, depth = 0.05) {
  const random = seeded(41)
  const position = new Float32Array(count * 3)
  const { ring, ringWidth, from, to, width, dot } = CROSSHAIR
  const ringArea = 2 * Math.PI * ring * ringWidth
  const lineArea = 4 * (to - from) * width
  const total = ringArea + lineArea + Math.PI * dot * dot * 1.6
  for (let i = 0; i < count; i++) {
    const place = random() * total
    const angle = random() * Math.PI * 2
    let point: [number, number]
    if (place < ringArea) {
      const r = ring + (random() - 0.5) * ringWidth
      point = [Math.cos(angle) * r, Math.sin(angle) * r]
    } else if (place < ringArea + lineArea) {
      const along = from + random() * (to - from)
      const across = (random() - 0.5) * width
      const arms: Array<[number, number]> = [
        [along, across],
        [-along, across],
        [across, along],
        [across, -along],
      ]
      point = arms[Math.floor(random() * 4)]!
    } else {
      const r = Math.sqrt(random()) * dot
      point = [Math.cos(angle) * r, Math.sin(angle) * r]
    }
    position.set([...point, (random() - 0.5) * depth], i * 3)
  }
  return position
}

/** One step for each shape, so that nobody has to wait for all of them in one frame. */
const steps = (count: number) => {
  const parts: Partial<ReturnType<typeof join>> = {}
  return {
    parts,
    todo: [
      () => void ({ position: parts.mark, extra: parts.random } = markParticles(count)),
      () => void ({ position: parts.ball, paint: parts.paint } = ballParticles(count)),
      () => void (parts.crosshair = crosshairParticles(count)),
    ],
  }
}
type Particles = Record<'mark' | 'random' | 'ball' | 'paint' | 'crosshair', Float32Array>
const join = (parts: Partial<Particles>) => parts as Particles
const known = new Map<number, ReturnType<typeof steps>>()
const planFor = (count: number) => {
  if (!known.has(count)) known.set(count, steps(count))
  return known.get(count)!
}

/** Calculates the next shape. Called in quiet moments, long before the chapter. Returns false when all are there. */
export function prepareShapes(count: number) {
  const { todo } = planFor(count)
  todo.shift()?.()
  return todo.length > 0
}

/** The shapes for this many particles. Calculated once per visit. */
export function shapeParticles(count: number): Particles {
  while (prepareShapes(count)) continue
  return join(planFor(count).parts)
}
