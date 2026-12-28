import { describe, expect, it } from 'vitest'
import { apartOf, lineOf, RIG_NAMES_AT, RIG_PARTS, rigAt } from './timeline'

const steps = Array.from({ length: 1001 }, (_, i) => i / 1000)

describe('The Rig', () => {
  it('starts and ends in one piece', () => {
    for (const part of RIG_PARTS) for (const p of [0, 0.2, 0.9, 1]) expect(apartOf(part, p)).toBeCloseTo(0, 5)
  })

  it('is completely open while the names can be read, with every line drawn', () => {
    for (const p of [RIG_NAMES_AT - 0.03, RIG_NAMES_AT, RIG_NAMES_AT + 0.03]) {
      for (const part of RIG_PARTS) expect(apartOf(part, p)).toBeCloseTo(1, 5)
      RIG_PARTS.forEach((_, i) => expect(lineOf(i, RIG_PARTS.length, p)).toBeCloseTo(1, 5))
    }
  })

  it('never jumps: one pixel of scrolling moves nothing far', () => {
    for (const part of RIG_PARTS)
      steps.slice(1).forEach((p, i) => {
        const step = Math.abs(apartOf(part, p) - apartOf(part, steps[i]!))
        expect(step, `${part} at ${p}`).toBeLessThan(0.05)
      })
    const values = steps.map(rigAt)
    for (const key of ['open', 'glass', 'scan', 'studio', 'turn'] as const)
      values.slice(1).forEach((value, i) => expect(Math.abs(value[key] - values[i]![key])).toBeLessThan(0.05))
  })

  it('does not move parts through the closed case, and switches on only when it is closed again', () => {
    for (const p of steps) {
      const { glass, scan, power } = rigAt(p)
      const most = Math.max(...RIG_PARTS.map((part) => apartOf(part, p)))
      if (most > 0.02) expect(glass, `glass at ${p}`).toBe(1)
      if (most > 0.25) expect(scan, `scan at ${p}`).toBeGreaterThan(0.5)
      if (power > 0) expect(most + glass + scan, `power at ${p}`).toBeLessThan(0.1)
    }
  })
})
