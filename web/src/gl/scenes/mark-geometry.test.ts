import { describe, expect, it } from 'vitest'
import { area, bodyGeometry, ledGeometry, markParticles, offsetOutline, UNIT_POINTS } from './mark-geometry'

describe('3D logo', () => {
  it('is one unit high and centred', () => {
    const ys = UNIT_POINTS.map(([, y]) => y)
    const xs = UNIT_POINTS.map(([x]) => x)
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(1, 2)
    expect(Math.max(...xs) + Math.min(...xs)).toBeCloseTo(0, 2)
  })
  it('grows and shrinks evenly without twisting', () => {
    const size = (d: number) => Math.abs(area(offsetOutline(UNIT_POINTS, d)))
    expect(size(0.02)).toBeGreaterThan(size(0))
    expect(size(-0.006)).toBeLessThan(size(0))
    expect(
      offsetOutline(UNIT_POINTS, 0)
        .flat()
        .every((v, i) => Math.abs(v - UNIT_POINTS.flat()[i]!) < 1e-9),
    ).toBe(true)
  })
  it('has a closed LED strip and stays light', () => {
    const along = ledGeometry().getAttribute('along')
    expect([along.getX(0), along.getX(along.count - 2)]).toEqual([0, 1])
    expect(bodyGeometry().getAttribute('position').count / 3).toBeLessThan(1000)
  })
  it('spreads particles over the logo, the same way every time', () => {
    const { position, extra } = markParticles(4000)
    expect(markParticles(4000).position).toEqual(position)
    expect(position.every((v) => Math.abs(v) <= 0.51)).toBe(true)
    expect(extra.every((v) => v >= 0 && v < 1)).toBe(true)
    // The open counter inside the Q stays empty.
    const inHole = Array.from({ length: 4000 }, (_, i) => [position[i * 3]!, position[i * 3 + 1]!]).filter(
      ([x, y]) => Math.hypot(x!, y! - 0.2) < 0.06,
    )
    expect(inHole).toHaveLength(0)
  })
})
