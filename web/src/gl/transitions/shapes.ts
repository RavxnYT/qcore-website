/**
 * The page is cut with these shapes while the canvas draws light along the same edge (transition-overlay.ts).
 * hidden runs from 0 (page fully visible) to 1 (page gone). direction 1 hides the old page, -1 shows the new one.
 */
export type TransitionStyle = 'wipe' | 'portal' | 'glitch' | 'fade'
export type Direction = 1 | -1
export type Screen = { width: number; height: number; top: number } // top: scroll position of the screen in the page

export const STYLE_INDEX: Record<TransitionStyle, number> = { fade: 0, wipe: 1, portal: 2, glitch: 3 }
export const TIMING: Record<TransitionStyle, { cover: number; reveal: number }> = {
  wipe: { cover: 0.38, reveal: 0.43 },
  portal: { cover: 0.4, reveal: 0.45 },
  glitch: { cover: 0.17, reveal: 0.17 },
  fade: { cover: 0.075, reveal: 0.075 },
}

/** Style by destination (plan 13.4). */
export function styleFor(path: string): TransitionStyle {
  if (path.startsWith('/tournaments')) return 'glitch'
  if (path.startsWith('/branches') || path.startsWith('/lounge')) return 'portal'
  return 'wipe'
}

const px = (points: Array<[number, number]>) =>
  `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`

/** The same number trick as hash() in the shaders, so blocks fall in the same rows. */
const hash = (x: number, y: number) => {
  const fract = (v: number) => v - Math.floor(v)
  const q = [fract(x * 0.1031), fract(y * 0.1031), fract(x * 0.1031)] as [number, number, number]
  const d = q[0] * (q[1] + 33.33) + q[1] * (q[2] + 33.33) + q[2] * (q[0] + 33.33)
  return fract((q[0] + d + q[1] + d) * (q[2] + d))
}

export function clipPath(
  style: TransitionStyle,
  hidden: number,
  direction: Direction,
  { width, height, top }: Screen,
): string {
  if (style === 'fade' || hidden <= 0) return 'none'
  if (hidden >= 1) return 'inset(100%)'

  if (style === 'wipe') {
    const depth = height * 0.3
    const travel = direction === 1 ? hidden : 1 - hidden
    const edge = -depth + (width + depth) * travel
    const [low, mid, high] = [top, top + height / 2, top + height]
    return direction === 1
      ? px([
          [edge, low],
          [Math.max(width, edge + depth), low],
          [Math.max(width, edge + depth), high],
          [edge, high],
          [edge + depth, mid],
        ])
      : px([
          [Math.min(0, edge), low],
          [edge, low],
          [edge + depth, mid],
          [edge, high],
          [Math.min(0, edge), high],
        ])
  }

  if (style === 'portal') {
    const radius = Math.hypot(width, height) * 0.72 * (1 - hidden)
    const [x, y] = [width / 2, top + height / 2]
    const side = radius * 0.8134
    return px([
      [x, y - radius],
      [x + side, y - radius / 2],
      [x + side, y + radius / 2],
      [x, y + radius],
      [x - side, y + radius / 2],
      [x - side, y - radius / 2],
    ])
  }

  // Glitch: rows disappear in five steps.
  const step = Math.floor(hidden * 5) / 5
  const rows = Math.ceil(height / 46)
  const points: Array<[number, number]> = [[0, top]]
  for (let row = 0; row < rows; row++) {
    const [from, to] = [top + row * 46, top + (row + 1) * 46]
    if (hash(row, 5) >= step) points.push([0, from], [width, from], [width, to], [0, to])
    else points.push([0, to])
  }
  return px(points)
}
