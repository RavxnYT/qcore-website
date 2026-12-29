import { arenaAt, arenaPlace } from '@/gl/scenes/arena/timeline'
import { lessMotion } from '@/lib/motion'
import { testMode } from '@/lib/test-mode'
import { arena } from './arena-state'
import { chapterProgress, scrollState } from './scroll-state'
import { glideTo, onFrame } from './scroll-engine'

/** Seconds in which the picture follows, so that a quick hand on the names never makes it flicker. */
const FOLLOW = 0.16

/**
 * C6 on the page. On computers scrolling moves the games sideways (F31), on phones and without 3D they are a row to
 * swipe through. The names below lead to each game, also with the arrow keys. Returns a function that stops it.
 */
export function startArena(section: HTMLElement) {
  const row = section.querySelector<HTMLElement>('.arena-row')!
  const panels = [...row.children] as HTMLElement[]
  const tabs = [...section.querySelectorAll<HTMLButtonElement>('[data-game]')]
  const announce = section.querySelector<HTMLElement>('[data-announce]')!
  const count = panels.length
  /** The name under the mouse or with the keyboard focus. The picture goes there as long as it is (F30). */
  let looking: number | null = null
  let travels = false
  let shown = -1
  let current = -1
  let inView = false

  const spanOfArena = () => scrollState.chapters.find(({ id }) => id === 'c6')
  const go = (index: number) => {
    const i = Math.max(0, Math.min(count - 1, index))
    const span = spanOfArena()
    looking = null
    if (travels && span) glideTo(Math.round(span.start + (span.end - span.start) * arenaPlace(i, count)))
    else row.scrollTo({ left: i * row.clientWidth, behavior: lessMotion() ? 'instant' : 'smooth' })
    announce.textContent = `${tabs[i]?.dataset.game}, ${i + 1} of ${count}`
    return i
  }

  const stopFrames = onFrame((_, delta) => {
    const span = spanOfArena()
    if (!span) return
    // Only where the chapter is longer than its screen, see lengthVh in chapters.ts.
    const now = span.pinned && span.end - span.start > scrollState.viewport.height
    if (now !== travels) {
      travels = now
      section.toggleAttribute('data-travels', travels)
      // Nothing to move by hand while scrolling does it.
      row.tabIndex = travels ? -1 : 0
      if (travels) row.scrollLeft = 0
      else panels.forEach((panel) => panel.removeAttribute('style'))
      shown = -1
    }
    // Asking how far the row is swiped costs a new layout, so only while somebody can see it.
    const { y, viewport } = scrollState
    const seen = y + viewport.height > span.top && y < span.bottom
    if (seen !== inView) section.toggleAttribute('data-seen', (inView = seen))
    if (!seen && current >= 0) return
    const place = travels
      ? arenaAt(chapterProgress('c6'), count)
      : row.scrollLeft / Math.max(1, row.clientWidth)
    const wanted = travels && looking !== null ? looking : place
    const follow = travels && !testMode().freeze ? 1 - Math.exp(-delta / FOLLOW) : 1
    arena.at += (wanted - arena.at) * follow
    if (Math.abs(wanted - arena.at) < 0.0004) arena.at = wanted
    if (arena.at === shown) return
    shown = arena.at
    if (travels)
      panels.forEach((panel, i) => {
        const shift = i - arena.at
        panel.style.transform = `translate3d(${(shift * 100).toFixed(3)}%, 0, 0)`
        // Far away panels must not be read or found by the mouse.
        panel.style.visibility = Math.abs(shift) < 1 ? '' : 'hidden'
      })
    const nearest = Math.round(arena.at)
    if (nearest === current) return
    current = nearest
    tabs.forEach((tab, i) => {
      if (i === current) tab.setAttribute('aria-current', 'true')
      else tab.removeAttribute('aria-current')
    })
  })

  const indexOf = (target: EventTarget | null) =>
    tabs.findIndex((tab) => target instanceof Node && tab.contains(target))
  const onClick = (event: MouseEvent) => {
    const i = indexOf(event.target)
    if (i >= 0) go(i)
  }
  const look = (event: Event) => {
    const i = indexOf(event.target)
    if (i < 0) return
    if (event instanceof PointerEvent && event.pointerType !== 'mouse') return
    if (event.type === 'focusin' && !tabs[i]!.matches(':focus-visible')) return
    looking = i
  }
  const leave = (event: Event) => {
    if (event instanceof PointerEvent && indexOf(event.relatedTarget) >= 0) return
    looking = null
  }
  const onKey = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    const from = indexOf(event.target)
    if (!step || from < 0) return
    event.preventDefault()
    const i = go(from + step)
    tabs[i]!.focus({ preventScroll: true })
    looking = null
  }
  const bar = tabs[0]!.closest<HTMLElement>('.arena-tabs')!
  bar.addEventListener('click', onClick)
  bar.addEventListener('pointerover', look)
  bar.addEventListener('pointerout', leave)
  bar.addEventListener('focusin', look)
  bar.addEventListener('focusout', leave)
  bar.addEventListener('keydown', onKey)
  return () => {
    stopFrames()
    bar.removeEventListener('click', onClick)
    bar.removeEventListener('pointerover', look)
    bar.removeEventListener('pointerout', leave)
    bar.removeEventListener('focusin', look)
    bar.removeEventListener('focusout', leave)
    bar.removeEventListener('keydown', onKey)
    section.removeAttribute('data-travels')
    panels.forEach((panel) => panel.removeAttribute('style'))
    arena.at = 0
  }
}
