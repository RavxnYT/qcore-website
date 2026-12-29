import { describe, expect, it } from 'vitest'
import { CHAPTERS, READY_CHAPTERS } from './chapters'
import { contrast } from '@/lib/color'
import { chapterBlend, chapterProgress, chaptersNear, scrollState, spanOf } from './scroll-state'

const spans = [spanOf('c1', 0, 1000, 1000), spanOf('c3', 1000, 4000, 1000), spanOf('c4', 5000, 1200, 1000)]

describe('chapter progress', () => {
  it('runs 0 to 1 and gives the same value scrolling down and up', () => {
    scrollState.chapters = spans
    const down = Array.from({ length: 70 }, (_, i) => chapterProgress('c3', i * 100))
    const up = Array.from({ length: 70 }, (_, i) => chapterProgress('c3', 6900 - i * 100)).reverse()
    expect(down).toEqual(up)
    expect([chapterProgress('c3', 1000), chapterProgress('c3', 2500), chapterProgress('c3', 4000)]).toEqual([
      0, 0.5, 1,
    ])
    expect([chapterProgress('c3', -50), chapterProgress('c3', 99999), chapterProgress('c9', 10)]).toEqual([
      0, 1, 0,
    ])
  })
  it('blends backgrounds before the next chapter without a jump', () => {
    expect(chapterBlend(spans, 0, 1000)).toEqual({ current: 'c1', next: 'c3', mix: 0 })
    const before = chapterBlend(spans, 499.9, 1000)!
    const after = chapterBlend(spans, 500, 1000)!
    expect([before.next, Math.round(before.mix)]).toEqual([after.current, 1])
    expect(after.mix).toBe(0)
    expect(chapterBlend([], 0, 1000)).toBeNull()
  })
  it('keeps at most the visible scenes and the next one', () => {
    expect(chaptersNear(spans, 0, 1000)).toEqual(['c1', 'c3'])
    expect(chaptersNear(spans, 3000, 1000)).toEqual(['c3', 'c4'])
    expect(chaptersNear(spans, 5200, 1000)).toEqual(['c4'])
  })
})

describe('chapters file', () => {
  it('has all eleven chapters in order, with readable text on every background', () => {
    expect(CHAPTERS.map((c) => c.id)).toEqual(Array.from({ length: 11 }, (_, i) => `c${i + 1}`))
    expect(READY_CHAPTERS[0]?.id).toBe('c1')
    for (const { background } of CHAPTERS)
      for (const ink of ['#f1f6ee', '#9db09f', '#38fc38', '#ffb14a', '#ff5a4f'])
        expect(contrast(ink, background.color)).toBeGreaterThan(4.5)
  })
  it('gives phones as much time as computers, because a finger throws the page further than a wheel', () => {
    // C6 and C9 are lists on phones: games to swipe through, and prices.
    for (const { id, lengthVh } of READY_CHAPTERS.filter(({ id }) => id !== 'c6' && id !== 'c9'))
      expect(lengthVh.mobile, id).toBeGreaterThanOrEqual(lengthVh.desktop * 0.9)
  })
})
