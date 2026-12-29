/**
 * Floor plan and camera route of the artistic lounge (plan C2). Metres, y up. The visitor starts at z = 5
 * and looks toward -z. Shaders and models read the same numbers, so everything lines up.
 */
export type Vec3 = readonly [number, number, number]
type Room = { min: Vec3; max: Vec3 }

export const HALL: Room = { min: [-1.8, 0, -8], max: [1.8, 2.8, 6] }
export const PC_HALL: Room = { min: [-6.5, 0, -22], max: [6.5, 3.3, -8] }
export const BILLIARDS: Room = { min: [6.5, 0, -25], max: [20, 3.3, -9.4] }

/** The glowing Q at the end of the entrance. The wall behind it is open in the shape of its hexagon. */
export const SIGN = { center: [0, 1.52, -7.58] as Vec3, height: 1.55 }
/** Middle of the opening in the Q that the camera flies through, in units of the sign height. */
export const EYE = 0.205
/** Passage from the PC hall to the billiards hall, in the wall x = 6.5. */
export const PASSAGE = { from: -19.4, to: -15, height: 2.65 }

export const SEAT = { spacing: 1.25, first: 1.42, deskDepth: 0.75, deskHeight: 0.74 }
/** Rows of desks. side -1 is left of the aisle, 1 is right. The right side stays free near the passage. */
export const ROWS = [
  { z: -11, sides: [-1, 1] },
  { z: -13.5, sides: [-1, 1] },
  { z: -16.2, sides: [-1] },
  { z: -18.9, sides: [-1] },
] as const
export const SEATS_PER_SIDE = 4
export const seats = ROWS.flatMap(({ z, sides }) =>
  sides.flatMap((side) =>
    Array.from({ length: SEATS_PER_SIDE }, (_, i) => ({ x: side * (SEAT.first + i * SEAT.spacing), z })),
  ),
)

/** Play field 2.54 x 1.27 m, long side along x. The last one is the table where the tour ends. */
export const TABLE = { length: 2.84, width: 1.57, height: 0.8, playLength: 2.54, playWidth: 1.27 }
export const TABLES = [
  { x: 9.6, z: -14.3 },
  { x: 9.6, z: -20.1 },
  { x: 13.5, z: -14.3 },
  { x: 13.5, z: -20.1 },
  { x: 16.9, z: -17.2 },
] as const
export const HERO_TABLE = TABLES[4]
export const LAMP = { bottom: 1.6, spacing: 0.78 }
export const BALL = 0.0286

/** Balls on the hero table, relative to its middle: the rack at the far end and the cue ball in front. */
export const rack = (): Array<{ x: number; z: number; number: number }> => {
  const order = [1, 9, 2, 10, 8, 3, 11, 7, 14, 4, 5, 13, 15, 6, 12]
  const balls: Array<{ x: number; z: number; number: number }> = [{ x: -0.66, z: 0.05, number: 0 }]
  let index = 0
  for (let row = 0; row < 5; row++)
    for (let i = 0; i <= row; i++)
      balls.push({ x: 0.5 + row * BALL * 1.7335, z: (i - row / 2) * BALL * 2.002, number: order[index++]! })
  return balls
}

type Key = { at: number; position: Vec3; look: Vec3 }
/** Camera route. at is the walk from 0 to 1. Curves run smoothly through every point. */
export const ROUTE: readonly Key[] = [
  { at: 0, position: [0, 1.42, 5.2], look: [0, 1.4, -4] },
  { at: 0.12, position: [0, 1.44, 3.5], look: [0, 1.36, -6] },
  { at: 0.3, position: [0, 1.46, -1.4], look: [0, 1.0, -8] },
  { at: 0.38, position: [0, 1.835, -6.7], look: [0, 1.8, -12] },
  { at: 0.41, position: [0, 1.838, -8.1], look: [0, 1.72, -13.5] },
  { at: 0.46, position: [0, 1.76, -9.3], look: [-0.35, 1.25, -15.5] },
  { at: 0.57, position: [0, 1.6, -11.3], look: [-0.7, 1.15, -17.5] },
  { at: 0.65, position: [0.5, 1.5, -15], look: [4.6, 1.28, -18] },
  { at: 0.72, position: [3.6, 1.48, -17.1], look: [9.6, 1.2, -17.3] },
  { at: 0.8, position: [8.2, 1.52, -17.2], look: [14.5, 1.05, -17.2] },
  { at: 0.88, position: [12.4, 1.4, -17.15], look: [17, 0.9, -17.2] },
  { at: 0.95, position: [14.75, 1.17, -17.08], look: [17.4, 0.83, -17.2] },
  { at: 1, position: [15.02, 1.1, -17.08], look: [17.4, 0.83, -17.2] },
]

/** Smooth curve through all keys that never overshoots backwards between two equal values. */
function curve(at: number, value: (key: Key) => number) {
  const last = ROUTE.length - 1
  if (at <= 0) return value(ROUTE[0]!)
  if (at >= 1) return value(ROUTE[last]!)
  const i = ROUTE.findIndex((key, index) => index < last && at < ROUTE[index + 1]!.at)
  const slope = (a: number) => {
    const b = Math.max(0, Math.min(last - 1, a))
    return (value(ROUTE[b + 1]!) - value(ROUTE[b]!)) / (ROUTE[b + 1]!.at - ROUTE[b]!.at)
  }
  // Tangent at a key: average of both sides, zero when the direction changes.
  const tangent = (index: number) => {
    if (index === 0 || index === last) return 0
    const [before, after] = [slope(index - 1), slope(index)]
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
  }
  const [from, to] = [ROUTE[i]!, ROUTE[i + 1]!]
  const span = to.at - from.at
  const t = (at - from.at) / span
  const [t2, t3] = [t * t, t * t * t]
  return (
    (2 * t3 - 3 * t2 + 1) * value(from) +
    (t3 - 2 * t2 + t) * span * tangent(i) +
    (-2 * t3 + 3 * t2) * value(to) +
    (t3 - t2) * span * tangent(i + 1)
  )
}
const along = (at: number, pick: (key: Key) => Vec3): Vec3 => [
  curve(at, (key) => pick(key)[0]),
  curve(at, (key) => pick(key)[1]),
  curve(at, (key) => pick(key)[2]),
]
/** An upright screen shows only a narrow strip of the room. In the PC hall it has to show the PCs and not the aisle. */
const ASIDE = { from: 0.42, full: 0.49, until: 0.56, to: 0.64, look: [-3.4, -0.5], step: 0.75 } as const
const ramp = (a: number, b: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export function cameraAt(walk: number, aspect = 2) {
  const [x, y, z] = along(walk, (key) => key.position)
  const [lookX, lookY, lookZ] = along(walk, (key) => key.look)
  const share =
    ramp(1, 0.6, aspect) * ramp(ASIDE.from, ASIDE.full, walk) * (1 - ramp(ASIDE.until, ASIDE.to, walk))
  const position: Vec3 = [x + ASIDE.step * share, y, z]
  const look: Vec3 = [lookX + ASIDE.look[0] * share, lookY + ASIDE.look[1] * share, lookZ]
  return { position, look }
}

/** Which rooms can be seen. The others are not drawn. */
export const roomsAt = (walk: number) => ({
  hall: walk < 0.43,
  pcs: walk > 0.13 && walk < 0.82,
  billiards: walk > 0.5,
})

/** Share of the walk that happens before chapter C2 is pinned, while the picture is still on the monitor. */
export const BEFORE_PIN = 0.3
/** Captions, as ranges of the C2 progress. */
export const STOPS = [
  { from: -1, to: 0.075 },
  { from: 0.22, to: 0.47 },
  { from: 0.6, to: 0.9 },
] as const
/** Progress in the middle of each caption, for the Tab key. */
export const STOP_PLACES = [0, 0.32, 0.72] as const
