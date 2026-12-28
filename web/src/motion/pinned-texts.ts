'use client'
import { useEffect, type RefObject } from 'react'
import type { ChapterId } from './chapters'

/**
 * Fades a text of a pinned chapter. It stays reachable with the Tab key while it cannot be seen, because
 * usePinnedFocus then moves the chapter to it (BUG-011). The mouse goes through it.
 */
export function fadeText(element: HTMLElement, shown: number) {
  element.style.opacity = shown === 1 ? '' : String(shown)
  element.style.pointerEvents = shown < 0.5 ? 'none' : ''
}

/** pinnedFocus for React components. */
export function usePinnedFocus(
  id: ChapterId,
  root: RefObject<HTMLElement | null>,
  placeOf: (target: HTMLElement) => number | null,
) {
  useEffect(() => {
    let stop = () => {}
    let cancelled = false
    void import('./engine').then(({ pinnedFocus }) => {
      if (!cancelled && root.current) stop = pinnedFocus(id, root.current, placeOf)
    })
    return () => {
      cancelled = true
      stop()
    }
    // placeOf only reads constants, so it never needs a new listener.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, root])
}

/** For chapters with several stops: the progress in the middle of the stop that contains the target. */
export const stopPlace = (places: readonly number[]) => (target: HTMLElement) => {
  const stop = target.closest('[data-stop]')
  const index = stop ? [...stop.parentElement!.querySelectorAll('[data-stop]')].indexOf(stop) : -1
  return places[index] ?? null
}
