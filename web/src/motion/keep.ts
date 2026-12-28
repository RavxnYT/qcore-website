import type { ChapterId } from './chapters'
import type { ChapterSpan } from './scroll-state'

/** Seconds without scrolling before the next scene is loaded, and between two of them. */
const REST = 0.6
const PAUSE = 1.2

/**
 * Computers have room for all scenes of a page. There a scene stays once it was loaded, and the next ones are loaded
 * one by one while nobody scrolls. So nothing has to be built while the page is moving, in either direction.
 */
export class SceneKeeper {
  private kept = new Set<ChapterId>()
  private stillSince = 0
  private lastAdded = 0
  private y = -1

  /** `near` are the chapters that are needed now. Returns all that should be loaded, in the order of the page. */
  update(spans: ChapterSpan[], near: ChapterId[], y: number, time: number, ready: boolean) {
    if (y !== this.y) this.stillSince = time
    this.y = y
    for (const id of near) this.kept.add(id)
    const rested = time - this.stillSince > REST && time - this.lastAdded > PAUSE
    if (ready && rested) {
      const next = spans.find(({ id }) => !this.kept.has(id))
      if (next) {
        this.kept.add(next.id)
        this.lastAdded = time
      }
    }
    return spans.filter(({ id }) => this.kept.has(id)).map(({ id }) => id)
  }
}
