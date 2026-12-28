/** Places the names around an object without ever covering each other (M4-03). Pure numbers, tested on their own. */

export type LabelInput = {
  /** Where the line touches the object, in pixels. */
  point: { x: number; y: number }
  /** Size of the name. */
  width: number
  height: number
  side: 'left' | 'right'
  /** The name wants to stand this much lower than the point, in pixels. */
  lower?: number
}
export type LabelArea = {
  top: number
  bottom: number
  /** Outer edges of both columns. */
  left: number
  right: number
  /** Smallest space between two names. */
  gap: number
  /** Width of the screen. */
  width: number
}
/** Space between the end of a name and the end of its line, and between a name and the side of the screen. */
const CLEAR = 6
const EDGE = 8

/**
 * Moves values apart until each has its room, and as little as possible (the least total square distance). Small
 * changes of the input give small changes of the result, so nothing jumps while the object turns.
 */
export function spread(wanted: number[], sizes: number[], gap: number, from: number, to: number) {
  // Without the room that the names before it need, the values only have to be in rising order.
  const offsets = sizes.map((_, i) => sizes.slice(0, i).reduce((sum, size) => sum + size + gap, 0))
  const blocks: Array<{ sum: number; count: number }> = []
  wanted.forEach((value, i) => {
    blocks.push({ sum: value - offsets[i]!, count: 1 })
    for (;;) {
      const [before, last] = blocks.slice(-2)
      if (!last || !before || before.sum / before.count <= last.sum / last.count) break
      blocks.splice(-2, 2, { sum: before.sum + last.sum, count: before.count + last.count })
    }
  })
  const most = to - (offsets.at(-1) ?? 0) - (sizes.at(-1) ?? 0)
  return blocks
    .flatMap(({ sum, count }) => Array<number>(count).fill(sum / count))
    .map((value, i) => Math.max(from, Math.min(most, value)) + offsets[i]!)
}

/** Top left corner of every name. In each column the names stand in the order in which they are given. */
export function placeLabels(labels: LabelInput[], area: LabelArea) {
  const result = labels.map(() => ({ x: 0, y: 0 }))
  for (const side of ['left', 'right'] as const) {
    const own = labels.flatMap((label, i) => (label.side === side ? [{ label, i }] : []))
    if (!own.length) continue
    const total = own.reduce((sum, { label }) => sum + label.height, 0)
    // On very low screens the names move closer together instead of leaving the screen.
    const gap = Math.min(area.gap, (area.bottom - area.top - total) / Math.max(1, own.length - 1))
    const tops = spread(
      own.map(({ label }) => label.point.y - label.height + (label.lower ?? 0)),
      own.map(({ label }) => label.height),
      gap,
      area.top,
      area.bottom,
    )
    own.forEach(({ label, i }, k) => {
      const { point, width } = label
      // A name moves outward when its part is so near that the line would run through the letters.
      const x =
        side === 'left'
          ? Math.max(EDGE, Math.min(area.left, point.x - CLEAR - width))
          : Math.min(area.width - EDGE, Math.max(area.right, point.x + CLEAR + width)) - width
      result[i] = { x, y: tops[k]! }
    })
  }
  return result
}

/** The line starts at the object, bends once and then underlines the name. */
export function linePath({ point, width, height, side }: LabelInput, at: { x: number; y: number }) {
  const y = at.y + height
  const [inner, outer] = side === 'left' ? [at.x + width, at.x] : [at.x, at.x + width]
  const n = (value: number) => value.toFixed(1)
  return `M${n(point.x)} ${n(point.y)}L${n(inner)} ${n(y)}H${n(outer)}`
}
