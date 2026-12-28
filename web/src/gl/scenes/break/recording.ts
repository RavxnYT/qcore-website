import { BALL, TABLE } from '../lounge/plan'
import saved from './recording.json'

/**
 * The break of C7. It was calculated once by scripts/bake-break.mts and is only played here, so scrolling can move it
 * to any moment in both directions (plan 15.3). Metres and seconds, from the middle of the table: x along the table
 * toward the rack, z across it.
 *
 * Between two hits a ball moves on an exact curve. The recording keeps these curves and not single pictures, so there
 * is no rounding between two pictures, however slowly somebody scrolls through the hardest hit.
 */
export type Piece = {
  /** From this moment until the next piece: place + speed * t + push * t * t / 2. */
  from: number
  x: number
  z: number
  vx: number
  vz: number
  ax: number
  az: number
}
/** Inner edges of the cushions. */
export const CUSHION = { x: TABLE.playLength / 2 - 0.045, z: TABLE.playWidth / 2 - 0.045 }
export const POCKETS = [
  { x: -1.262, z: -0.627, r: 0.061 },
  { x: 0, z: -0.655, r: 0.056 },
  { x: 1.262, z: -0.627, r: 0.061 },
  { x: 1.262, z: 0.627, r: 0.061 },
  { x: 0, z: 0.655, r: 0.056 },
  { x: -1.262, z: 0.627, r: 0.061 },
] as const

/** Index 0 is the white ball, the others are the balls with that number. */
export const BREAK: readonly (readonly Piece[])[] = saved.balls.map((pieces) =>
  pieces.map(([from, x, z, vx, vz, ax, az]) => ({
    from: from!,
    x: x!,
    z: z!,
    vx: vx!,
    vz: vz!,
    ax: ax!,
    az: az!,
  })),
)
/** All balls lie still. */
export const BREAK_ENDS = saved.ends
/** Direction in which the cue hits the white ball. */
export const AIM = Math.atan2(BREAK[0]![0]!.vz, BREAK[0]![0]!.vx)

const pieceAt = (pieces: readonly Piece[], time: number) => {
  let i = pieces.length - 1
  while (i > 0 && pieces[i]!.from > time) i--
  return pieces[i]!
}
/** Place of a ball at any time. Before 0 it waits in the rack. */
export function ballAt(ball: number, time: number) {
  const pieces = BREAK[ball]!
  const piece = pieceAt(pieces, time)
  const t = Math.max(0, Math.min(time, BREAK_ENDS) - piece.from)
  return {
    x: piece.x + piece.vx * t + (piece.ax * t * t) / 2,
    z: piece.z + piece.vz * t + (piece.az * t * t) / 2,
  }
}

export type Path = {
  /** Corners and points on curves, with the way and the time until there. */
  points: Array<{ x: number; z: number; way: number; time: number }>
  length: number
}
/** Points on a curve of the way. Pieces are nearly always straight, so a few are enough. */
const STEPS = 6
/** The whole way of a ball as short straight lines, for its trail of light. */
export function pathOf(ball: number): Path {
  const pieces = BREAK[ball]!
  const points: Path['points'] = []
  let way = 0
  pieces.forEach((piece, i) => {
    const end = pieces[i + 1]?.from ?? piece.from
    const steps = end > piece.from ? STEPS : 1
    for (let k = 0; k < steps; k++) {
      const time = piece.from + ((end - piece.from) * k) / steps
      const { x, z } = ballAt(ball, time)
      const last = points.at(-1)
      const step = last ? Math.hypot(x - last.x, z - last.z) : 0
      if (last && step < 0.002) continue
      way += step
      points.push({ x, z, way, time })
    }
  })
  return { points, length: way }
}
/** How far a ball has come at this time, in metres. */
export function wayAt(path: Path, ball: number, time: number) {
  const { points } = path
  let i = points.length - 1
  while (i > 0 && points[i]!.time > time) i--
  const from = points[i]!
  const { x, z } = ballAt(ball, time)
  return Math.min(points[i + 1]?.way ?? path.length, from.way + Math.hypot(x - from.x, z - from.z))
}
/** Smallest free space between the edges of two balls at this time. Below 0 they would overlap. */
export function smallestGap(time: number) {
  const places = BREAK.map((_, ball) => ballAt(ball, time))
  let gap = Infinity
  places.forEach((a, i) => {
    for (const b of places.slice(i + 1)) gap = Math.min(gap, Math.hypot(a.x - b.x, a.z - b.z) - 2 * BALL)
  })
  return gap
}
