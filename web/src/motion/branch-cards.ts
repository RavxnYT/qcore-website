import { FOV } from '@/gl/scenes/desk/path'
import { cardsAt, currentCard, isSeen, poseOf, restOf } from '@/gl/scenes/cards/timeline'
import { cardCut, cardRoom, cardTap } from './branch-cards-state'
import { chapterFrame } from './chapter-frame'
import { pinnedFocus } from './pinned-focus'
import { glideTo, jumpTo } from './scroll-engine'
import { scrollState } from './scroll-state'

/** Distance of the eye that CSS needs to tilt a card exactly like the camera of the canvas. */
const EYE = 0.5 / Math.tan((FOV / 2) * (Math.PI / 180))

/** Moves the texts of the branch cards together with their pictures on the canvas. Returns a function that stops it. */
export function startBranchCards(section: HTMLElement) {
  const slots = [...section.querySelectorAll<HTMLElement>('[data-card]')]
  const cards = slots.map((slot) => slot.querySelector<HTMLElement>('.branch-card')!)
  const links = [...section.querySelectorAll<HTMLAnchorElement>('[data-card-link]')]

  const reset = () => {
    for (const element of [...slots, ...cards]) element.removeAttribute('style')
    links.forEach((link) => link.removeAttribute('aria-current'))
  }
  const spanOfCards = () => scrollState.chapters.find(({ id }) => id === 'c4')
  const placeOfCard = (i: number, { start, end }: { start: number; end: number }) =>
    Math.round(start + (end - start) * restOf(i, slots.length))
  /**
   * The address names a branch, for example in a new tab (BUG-030). All cards lie on top of each other, so the
   * browser only finds the beginning of the stack. Anywhere else the visitor has already moved on.
   */
  const openLinked = () => {
    const i = slots.findIndex(({ id }) => id === location.hash.slice(1))
    const span = spanOfCards()
    if (i < 0 || !span?.pinned || Math.abs(window.scrollY - span.start) > innerHeight / 2) return
    jumpTo(placeOfCard(i, span))
  }
  const bar = section.querySelector<HTMLElement>('.branch-bar')
  let measured: object | undefined
  /** Where the sign has room. Sizes only change with the screen, so this does not run while scrolling. */
  const measureRoom = () => {
    if (measured === scrollState.viewport) return
    measured = scrollState.viewport
    cardRoom.at = cards.map((card, i) => {
      const [text, name] = ['.branch-text', 'h3'].map((part) => card.querySelector<HTMLElement>(part)!)
      const from = bar ? bar.offsetTop + bar.offsetHeight - (scrollState.anchors[`c4-card-${i}`]?.y ?? 0) : 0
      const to = text!.offsetTop + name!.offsetTop
      const full = card.offsetHeight || 1
      return { middle: (from + to) / 2 / full, height: Math.max(0, to - from) / full }
    })
  }
  let opened = false
  const show = (progress: number | null) => {
    if (progress === null) return reset()
    measureRoom()
    if (!opened) {
      opened = true
      openLinked()
    }
    const { width, height } = scrollState.viewport
    const states = cardsAt(progress, slots.length)
    const current = currentCard(states)
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'true')
      else link.removeAttribute('aria-current')
    })
    slots.forEach((slot, i) => {
      const state = states[i]!
      const pose = poseOf(state, height)
      const card = cards[i]!
      // Hidden cards keep opacity 0 instead of visibility, so that the Tab key still reaches them.
      card.style.opacity = isSeen(state) ? String(1 - state.covered * 0.75) : '0'
      card.style.pointerEvents = i === current && isSeen(state) ? 'auto' : 'none'
      card.style.transform =
        pose.y || state.covered
          ? `translate3d(0, ${pose.y.toFixed(2)}px, 0) rotateX(${pose.tilt.toFixed(4)}rad) scale(${pose.scale.toFixed(4)})`
          : ''
      // The browser then moves the finished card instead of drawing its text again in every frame. At rest it is
      // off, because it makes the edges of letters a little softer.
      card.style.willChange = card.style.transform && isSeen(state) ? 'transform, opacity' : ''
      slot.style.perspective = `${(height * EYE).toFixed(1)}px`
      slot.style.perspectiveOrigin = `${width / 2}px ${height / 2}px`

      // The next picture is on the canvas behind this text, so the text ends where the next card begins.
      const next = scrollState.anchors[`c4-card-${i + 1}`]
      if (!state.covered || !next) return void (slot.style.clipPath = '')
      const top = next.y + poseOf(states[i + 1]!, height).y
      const right = next.x + next.width
      const cut = cardCut(next.width)
      slot.style.clipPath = `polygon(0 0, 100% 0, 100% ${top + cut * 0.6}px, ${right}px ${top + cut * 0.6}px, ${right - cut}px ${top}px, 0 ${top}px)`
    })
  }

  const placeOf = (target: HTMLElement) => {
    const i = slots.findIndex((slot) => slot.contains(target))
    return i < 0 ? null : restOf(i, slots.length)
  }
  const stopFrames = chapterFrame('c4', show)
  const stopFocus = pinnedFocus('c4', section, placeOf, show)

  const onClick = (event: MouseEvent) => {
    const i = links.findIndex((link) => event.target instanceof Node && link.contains(event.target))
    const span = spanOfCards()
    // As a plain list the links are normal links to a place on the page.
    if (i < 0 || !span?.pinned || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    event.stopPropagation()
    glideTo(placeOfCard(i, span))
    slots[i]!.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true })
  }
  const onTap = (event: PointerEvent) => {
    cardTap.at = { x: event.clientX, y: event.clientY }
  }
  addEventListener('hashchange', openLinked)
  section.addEventListener('click', onClick)
  section.addEventListener('pointerdown', onTap, { passive: true })
  return () => {
    stopFrames()
    stopFocus()
    removeEventListener('hashchange', openLinked)
    section.removeEventListener('click', onClick)
    section.removeEventListener('pointerdown', onTap)
    reset()
  }
}
