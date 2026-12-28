import type { ChapterId } from './chapters'
import { jumpTo } from './scroll-engine'
import { chapterProgress, scrollState } from './scroll-state'

/**
 * When the Tab key reaches something inside a pinned chapter, scrolls to the moment in which it can be seen
 * (BUG-011). `placeOf` returns that progress, or null when the target is always visible.
 */
export function pinnedFocus(
  id: ChapterId,
  section: HTMLElement,
  placeOf: (target: HTMLElement) => number | null,
  /** Moves the page elements at once, for chapters in which hidden elements wait outside the screen. */
  show?: (progress: number) => void,
) {
  const onFocus = ({ target }: FocusEvent) => {
    if (!(target instanceof HTMLElement) || !target.matches(':focus-visible')) return
    const place = placeOf(target)
    const span = scrollState.chapters.find((chapter) => chapter.id === id)
    if (place === null || !span?.pinned) return
    const goThere = () => {
      const inside = window.scrollY >= span.start && window.scrollY <= span.end
      if (inside && Math.abs(chapterProgress(id, window.scrollY) - place) < 0.03) return
      jumpTo(Math.round(span.start + (span.end - span.start) * place))
      show?.(place)
    }
    // At once: the browser then finds the target on the screen and does not scroll to a place of its own.
    goThere()
    // Some browsers scroll anyway, after this event.
    requestAnimationFrame(goThere)
  }
  section.addEventListener('focusin', onFocus)
  return () => section.removeEventListener('focusin', onFocus)
}
