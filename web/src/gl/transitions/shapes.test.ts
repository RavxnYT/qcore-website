import { describe, expect, it } from 'vitest'
import { clipPath, styleFor, TIMING, type Direction, type TransitionStyle } from './shapes'

const screen = { width: 1000, height: 800, top: 300 }

/** Is a screen point still visible? */
function visible(clip: string, x: number, y: number) {
  if (clip === 'none') return true
  if (clip === 'inset(100%)') return false
  const points = [...clip.matchAll(/(-?[\d.]+)px (-?[\d.]+)px/g)].map(
    (m) => [Number(m[1]), Number(m[2])] as const,
  )
  let inside = false
  points.forEach(([ax, ay], i) => {
    const [bx, by] = points[(i + points.length - 1) % points.length]!
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside
  })
  return inside
}
const share = (style: TransitionStyle, hidden: number, direction: Direction) => {
  const clip = clipPath(style, hidden, direction, screen)
  let count = 0
  for (let x = 5; x < 1000; x += 10) for (let y = 305; y < 1100; y += 10) if (visible(clip, x, y)) count++
  return count / 8000
}

describe('page transition shapes', () => {
  it.each(['wipe', 'portal', 'glitch'] as const)(
    '%s hides and shows the page smoothly in both directions',
    (style) => {
      for (const direction of [1, -1] as const) {
        const shares = Array.from({ length: 21 }, (_, i) => share(style, i / 20, direction))
        expect(shares[0]).toBe(1)
        expect(shares.at(-1)).toBe(0)
        expect(shares.every((value, i) => i === 0 || value <= shares[i - 1]! + 0.001)).toBe(true)
        // The first and last steps are small, so nothing pops.
        if (style !== 'glitch') expect(shares[0]! - shares[1]!).toBeLessThan(0.2)
      }
    },
  )
  it('stays inside the time limits of the plan', () => {
    for (const { cover, reveal } of Object.values(TIMING)) {
      expect(cover).toBeLessThanOrEqual(0.4)
      expect(reveal).toBeLessThanOrEqual(0.45)
    }
    // The glitch counts as one effect, so both halves together (BUG-016).
    expect(TIMING.glitch.cover + TIMING.glitch.reveal).toBeLessThanOrEqual(0.35)
  })
  it('chooses the style by destination', () => {
    expect(['/tournaments', '/branches/aqua', '/pricing', '/'].map(styleFor)).toEqual([
      'glitch',
      'portal',
      'wipe',
      'wipe',
    ])
  })
})
