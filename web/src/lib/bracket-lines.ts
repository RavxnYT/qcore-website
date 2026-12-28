/**
 * Lines of an empty bracket for eight teams. The drawing on the page and the trails of light in C7 use the same
 * numbers, so one can take the place of the other without a jump. Units of BRACKET_BOX.
 */
export const BRACKET_BOX = { width: 560, height: 340 } as const
export const BRACKET_STROKE = 3

const [FIRST, STEP] = [20, 43]
/** Where the rounds begin and end. The last line leads to the prize. */
const COLUMNS = [2, 104, 188, 272, 316] as const

type Point = readonly [number, number]
export type BracketLine = { round: number; points: readonly Point[] }

/** 8 + 4 + 2 + 1 = 15 lines, as many as numbered balls. Each runs to the match and then to the middle of it. */
export const BRACKET_LINES: readonly BracketLine[] = [8, 4, 2, 1].flatMap((lines, round) => {
  const gap = STEP * 2 ** round
  const top = FIRST + (gap - STEP) / 2
  return Array.from({ length: lines }, (_, i) => {
    const y = top + i * gap
    const [from, to] = [COLUMNS[round]!, COLUMNS[round + 1]!]
    const points: Point[] = [
      [from, y],
      [to, y],
    ]
    if (lines > 1) points.push([to, y + (i % 2 ? -gap / 2 : gap / 2)])
    return { round, points }
  })
})
