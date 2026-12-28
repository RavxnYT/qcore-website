/** Key positions of a keyboard without number pad. One unit is the size of a normal key. */
type Key = { x: number; z: number; width: number }
const GAP = -1 // negative numbers are empty space
const ROWS: number[][] = [
  [1, GAP, 1, 1, 1, 1, GAP / 2, 1, 1, 1, 1, GAP / 2, 1, 1, 1, 1],
  [...Array<number>(13).fill(1), 2],
  [1.5, ...Array<number>(12).fill(1), 1.5],
  [1.75, ...Array<number>(11).fill(1), 2.25],
  [2.25, ...Array<number>(10).fill(1), 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
]
const RIGHT_BLOCK = [[0, 1, 2], [0, 1, 2], [0, 1, 2], [], [1], [0, 1, 2]]
export const KEY = 0.019
export const KEYBOARD = { width: 18.4 * KEY, depth: 6.5 * KEY }

export function keyboardKeys(): Key[] {
  const keys: Key[] = []
  ROWS.forEach((row, r) => {
    const z = r + (r > 0 ? 0.25 : 0)
    let x = 0
    for (const width of row) {
      if (width > 0) keys.push({ x: x + width / 2, z, width })
      x += Math.abs(width)
    }
    for (const column of RIGHT_BLOCK[r]!) keys.push({ x: 15.25 + column + 0.5, z, width: 1 })
  })
  return keys.map(({ x, z, width }) => ({ x: (x - 9.125) * KEY, z: (z - 2.625) * KEY, width: width * KEY }))
}
