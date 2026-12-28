import { BRACKET_LINES } from '@/lib/bracket-lines'
import { ballAt, BREAK, BREAK_ENDS, type Path, pathOf } from './recording'

/**
 * Which ball becomes which line of the bracket. The 8 goes last, as in the game, so it is the line of the winner. Of
 * the others the balls on the left become the first round, and in every round the upper ones the upper lines, so the
 * lines cross each other as little as possible on their way.
 */
export const LINE_OF: readonly (number | null)[] = (() => {
  const places = BREAK.map((_, ball) => ({ ball, ...ballAt(ball, BREAK_ENDS) }))
  const others = places.filter(({ ball }) => ball !== 0 && ball !== 8).sort((a, b) => a.x - b.x)
  const rounds = [others.slice(0, 8), others.slice(8, 12), others.slice(12)]
  const order = [...rounds.flatMap((round) => round.sort((a, b) => a.z - b.z)), places[8]!]
  // The white ball belongs to nobody. Its trail only fades.
  return BREAK.map((_, ball) => (ball ? order.findIndex((entry) => entry.ball === ball) : null))
})()

type Point = { x: number; y: number }
/** Point at a share of the length of a line made of straight parts. */
export function along(points: readonly Point[], share: number): Point {
  const lengths = points
    .slice(1)
    .map((point, i) => Math.hypot(point.x - points[i]!.x, point.y - points[i]!.y))
  let left = share * lengths.reduce((sum, length) => sum + length, 0)
  for (const [i, length] of lengths.entries()) {
    if (left <= length || i === lengths.length - 1) {
      const t = length ? Math.min(1, left / length) : 0
      const [a, b] = [points[i]!, points[i + 1]!]
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
    }
    left -= length
  }
  return points[0]!
}
const shares = (points: readonly Point[]) => {
  let sum = 0
  const way = points.map((point, i) => {
    if (i) sum += Math.hypot(point.x - points[i - 1]!.x, point.y - points[i - 1]!.y)
    return sum
  })
  return way.map((value) => value / sum)
}

/** Every trail in at least this many parts, so that it can bend into any other shape. */
const PARTS = 44
export type Trail = {
  ball: number
  /** Share of the way, 0 to 1, and for each share the place on the table and in the bracket. */
  share: number[]
  table: Point[]
  bracket: Point[]
}
/** Corners that are closer than this share one point, and points between them leave out the space around corners. */
const NEAR = 0.004

/** Both shapes of every line with points at the same shares, including all corners of both. */
export function trails(paths: readonly Path[] = BREAK.map((_, ball) => pathOf(ball))): Trail[] {
  return paths.map((path, ball) => {
    const table = path.points.map(({ x, z }) => ({ x, y: z }))
    const line = LINE_OF[ball]
    const bracket =
      line === null || line === undefined ? table : BRACKET_LINES[line]!.points.map(([x, y]) => ({ x, y }))
    const points = shares(table).map((share, i) => ({
      share,
      table: table[i]!,
      bracket: along(bracket, share),
    }))
    const add = (share: number, own: Partial<Record<'table' | 'bracket', Point>>, always: boolean) => {
      const close = points.find((point) => Math.abs(point.share - share) < NEAR)
      if (close && always) Object.assign(close, own)
      else if (!close)
        points.push({ share, table: along(table, share), bracket: along(bracket, share), ...own })
    }
    shares(bracket).forEach((share, i) => add(share, { bracket: bracket[i]! }, true))
    for (let i = 0; i <= PARTS; i++) add(i / PARTS, {}, false)
    points.sort((a, b) => a.share - b.share)
    return {
      ball,
      share: points.map(({ share }) => share),
      table: points.map((point) => point.table),
      bracket: points.map((point) => point.bracket),
    }
  })
}
