import { describe, expect, it } from 'vitest'
import { alongAt, BEHIND, openAt, slideAt, startDistance } from './path'

const start = startDistance(0.6)
const sign = { x: 0.45, y: 0 }
const desk = { x: 0.4, y: 0.1 }

describe('the way through the Q (M4-10)', () => {
  it('begins in front of the sign and ends behind it, never backwards', () => {
    expect(alongAt(0, start)).toBe(-start)
    expect(alongAt(1, start)).toBeCloseTo(BEHIND, 9)
    for (let p = 0; p < 1; p += 0.01)
      expect(alongAt(p + 0.01, start)).toBeGreaterThanOrEqual(alongAt(p, start))
  })
  it('the opening is open before the camera moves', () => {
    expect(openAt(0)).toBe(0)
    let p = 0
    while (alongAt(p, start) === -start) p += 0.001
    expect(openAt(p)).toBe(1)
  })
  it('looks straight ahead in the opening, and at the page boxes before and after', () => {
    const through = slideAt(0, start, sign, desk)
    expect(Math.abs(through.x)).toBeLessThan(0.01)
    expect(Math.abs(through.y)).toBeLessThan(0.01)
    expect(slideAt(-start, start, sign, desk).x).toBeCloseTo(sign.x, 9)
    expect(slideAt(BEHIND, start, sign, desk)).toEqual(desk)
  })
  it('never jumps', () => {
    let last = slideAt(-start, start, sign, desk)
    for (let p = 0.002; p <= 1; p += 0.002) {
      const now = slideAt(alongAt(p, start), start, sign, desk)
      expect(Math.hypot(now.x - last.x, now.y - last.y)).toBeLessThan(0.02)
      last = now
    }
  })
})
