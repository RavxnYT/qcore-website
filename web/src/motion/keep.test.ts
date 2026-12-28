import { describe, expect, it } from 'vitest'
import { SceneKeeper } from './keep'
import { spanOf } from './scroll-state'

const spans = (['c1', 'c2', 'c3', 'c4'] as const).map((id, i) => spanOf(id, i * 3000, 3000, 900))

describe('scene keeper', () => {
  it('loads nothing extra while the page moves', () => {
    const keeper = new SceneKeeper()
    for (let i = 0; i < 300; i++) expect(keeper.update(spans, ['c1'], i, i / 60, true)).toEqual(['c1'])
  })
  it('loads the next scenes one by one while the page rests', () => {
    const keeper = new SceneKeeper()
    const sizes = new Set<number>()
    let last: string[] = []
    for (let i = 0; i < 400; i++) {
      const now = keeper.update(spans, ['c1'], 0, i / 60, true)
      expect(now.length - last.length).toBeLessThanOrEqual(last.length ? 1 : 2)
      sizes.add(now.length)
      last = now
    }
    expect(last).toEqual(['c1', 'c2', 'c3', 'c4'])
    expect(sizes.size).toBeGreaterThan(2)
  })
  it('waits until the first picture is there', () => {
    const keeper = new SceneKeeper()
    for (let i = 0; i < 400; i++) expect(keeper.update(spans, ['c1'], 0, i / 60, false)).toEqual(['c1'])
  })
  it('keeps what was seen, and forgets chapters of another page', () => {
    const keeper = new SceneKeeper()
    keeper.update(spans, ['c1', 'c2'], 0, 0, true)
    expect(keeper.update(spans, ['c4'], 9000, 0.1, true)).toEqual(['c1', 'c2', 'c4'])
    expect(keeper.update([], [], 0, 0.2, true)).toEqual([])
  })
})
