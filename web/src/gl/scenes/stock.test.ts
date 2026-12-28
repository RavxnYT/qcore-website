import { BoxGeometry } from 'three'
import { describe, expect, it, vi } from 'vitest'
import { breakStock } from './break/model'
import { rigStock } from './rig/model'
import { Stock } from './stock'

describe('stock of shapes', () => {
  it('builds every shape once, with a pause after each', async () => {
    const order: string[] = []
    const make = (name: string) => vi.fn(() => (order.push(name), new BoxGeometry()))
    const [a, b] = [make('a'), make('b')]
    const stock = new Stock({ a, b })
    setTimeout(() => order.push('page'))
    await stock.prepare()
    expect(order).toEqual(['a', 'page', 'b'])
    expect(stock.get('a')).toBe(stock.get('a'))
    await stock.prepare()
    expect(a).toHaveBeenCalledTimes(1)
    expect(b).toHaveBeenCalledTimes(1)
  })
  it('the shapes of C5 and C7 can be built, and none is empty', async () => {
    for (const stock of [rigStock, breakStock]) await stock.prepare()
    for (const name of ['case', 'gpu', 'frame', 'hologram'] as const)
      expect(rigStock.get(name).getAttribute('position').count).toBeGreaterThan(0)
    for (const name of ['wood', 'details', 'cue', 'trails'] as const)
      expect(breakStock.get(name).getAttribute('position').count).toBeGreaterThan(0)
  })
})
