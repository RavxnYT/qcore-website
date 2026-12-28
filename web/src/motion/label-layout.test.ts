import { describe, expect, it } from 'vitest'
import { linePath, placeLabels, spread, type LabelInput } from './label-layout'

const random = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

describe('names around an object', () => {
  it('leaves names alone that already have room', () => {
    expect(spread([10, 100, 200], [20, 20, 20], 8, 0, 400)).toEqual([10, 100, 200])
  })

  it('moves two names at the same height apart by the same way', () => {
    expect(spread([100, 100], [20, 20], 10, 0, 400)).toEqual([85, 115])
  })

  it('never lets names touch each other or leave the area, whatever the object does', () => {
    const next = random(7)
    for (let round = 0; round < 3000; round++) {
      const width = 360 + next() * 2200
      const height = 360 + next() * 1100
      const area = { top: 90, bottom: height - 40, left: 16, right: width - 16, gap: 14, width }
      const labels: LabelInput[] = Array.from({ length: 8 }, (_, i) => ({
        point: { x: next() * width, y: (next() * 1.6 - 0.3) * height },
        width: 60 + next() * 90,
        height: 22 + next() * 30,
        side: i % 2 ? 'right' : 'left',
      }))
      const boxes = placeLabels(labels, area).map((at, i) => ({ ...at, ...labels[i]!, ...at }))
      for (const [i, a] of boxes.entries()) {
        expect(a.y).toBeGreaterThanOrEqual(area.top - 0.01)
        expect(a.y + a.height).toBeLessThanOrEqual(area.bottom + 0.01)
        expect(a.x).toBeGreaterThanOrEqual(0)
        expect(a.x + a.width).toBeLessThanOrEqual(width)
        for (const b of boxes.slice(i + 1)) {
          const apart =
            a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y
          expect(apart, JSON.stringify([a, b])).toBe(true)
        }
      }
    }
  })

  it('moves a name outward when its line would run through the letters', () => {
    const area = { top: 0, bottom: 500, left: 60, right: 340, gap: 10, width: 400 }
    const label = { width: 80, height: 20 }
    const [near, far] = placeLabels(
      [
        { ...label, point: { x: 120, y: 100 }, side: 'left' },
        { ...label, point: { x: 200, y: 200 }, side: 'left' },
      ],
      area,
    )
    expect(near!.x + 80).toBeLessThan(120)
    expect(far!.x).toBe(60)
    const [right] = placeLabels([{ ...label, point: { x: 290, y: 100 }, side: 'right' }], area)
    expect(right!.x).toBeGreaterThan(290)
    expect(right!.x + 80).toBeLessThanOrEqual(392)
  })

  it('moves smoothly: a small step of the object is a small step of the names', () => {
    const at = (y: number) => spread([y, 120, 150], [30, 30, 30], 10, 0, 400)
    for (let y = 40; y < 260; y += 1)
      at(y + 1).forEach((value, i) => expect(Math.abs(value - at(y)[i]!)).toBeLessThan(1.01))
  })

  it('draws the line from the object to the inner end of the name and along it', () => {
    const label = { point: { x: 200, y: 50 }, width: 80, height: 20, side: 'left' as const }
    expect(linePath(label, { x: 10, y: 100 })).toBe('M200.0 50.0L90.0 120.0H10.0')
    expect(linePath({ ...label, side: 'right' }, { x: 300, y: 100 })).toBe('M200.0 50.0L300.0 120.0H380.0')
  })
})
