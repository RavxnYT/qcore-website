import type Lenis from 'lenis'
import { lessMotion, onMotionChange } from '@/lib/motion'
import { testMode } from '@/lib/test-mode'
import { calmWheel, glideEase, GLIDE_LIMIT, glideSeconds, SOFTNESS, steadyStep } from './calm'
import { isChapterId } from './chapters'
import { SceneKeeper } from './keep'
import { everyFrame } from './loop'
import { chapterBlend, chaptersNear, scrollState, spanOf } from './scroll-state'
import { cancelWipe, useTransition, wipeTo } from '@/gl/transitions/director'
import { returnFocus, rememberLink } from './back-focus'
import { useStage } from '@/stores/stage'

let lenis: Lenis | null = null
type Frame = (time: number, delta: number) => void
const listeners = new Set<Frame>()

/** Runs in every frame, after the scroll position is final. The 3D canvas draws from here. */
export function onFrame(listener: Frame) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

const keeper = new SceneKeeper()
let mouse: MediaQueryList | undefined
const hasMouse = () => (mouse ??= matchMedia('(any-pointer: fine)')).matches
/** Phones and weak computers only keep the scenes around the visitor. */
const hasRoom = (level: string | null) =>
  (level === 'high' || level === 'medium') && !testMode().freeze && hasMouse()

/** Seconds of the current frame. */
export const clock = { now: 0 }
let calmTime = 0
/** The time at which the browser shows this frame. The moment in which this code runs is later and uneven. */
const frameTime = () => Number(document.timeline?.currentTime ?? performance.now()) / 1000

/** Height that the address bar gives free right now. Asked only when the browser says that something has changed. */
let gone = 0
function readBar() {
  const { height, free } = scrollState.viewport
  gone = Math.max(0, Math.min(height - free, innerHeight - free))
}
/** Moves the 3D objects after the address bar, as fast as the texts do it in the style sheet. */
function followBar(delta: number) {
  if (scrollState.drop === gone) return
  const next = scrollState.drop + (gone - scrollState.drop) * (1 - Math.exp(-delta * 11))
  scrollState.drop = testMode().freeze || Math.abs(gone - next) < 0.3 ? gone : next
  for (const anchor of Object.values(scrollState.anchors))
    if (anchor.base !== undefined) anchor.y = anchor.base + scrollState.drop / 2
}

/** The one clock (plan 13.2): smooth scrolling, then scroll values, then everything that draws. */
function tick() {
  const time = frameTime()
  const delta = Math.max(0.0001, time - clock.now)
  clock.now = time
  calmTime += steadyStep(delta) * 1000
  lenis?.raf(calmTime)

  const y = window.scrollY
  const speed = (y - scrollState.y) / scrollState.viewport.height / delta
  // Large jumps such as a page change are not scrolling speed.
  const target =
    Math.abs(y - scrollState.y) > scrollState.viewport.height ? 0 : Math.max(-6, Math.min(6, speed))
  scrollState.velocity += (target - scrollState.velocity) * (1 - Math.exp(-delta * 10))
  if (y !== scrollState.y) scrollState.lastInput = time
  scrollState.y = y
  followBar(delta)

  if (!resizing) {
    const current = chapterBlend(scrollState.chapters, y, scrollState.viewport.height)?.current
    const span = scrollState.chapters.find(({ id }) => id === current)
    place = span ? { id: span.id, progress: (y - span.start) / (span.end - span.start) } : null
  }

  const needed = chaptersNear(scrollState.chapters, y, scrollState.viewport.height)
  const { near: known, level, live } = useStage.getState()
  const near = hasRoom(level) ? keeper.update(scrollState.chapters, needed, y, time, live) : needed
  if (near.length !== known.length || near.some((id, i) => id !== known[i])) useStage.setState({ near })

  for (const listener of listeners) listener(time, delta)
}

/**
 * The style sheet decides whether a chapter is pinned. Its height says nothing: without 3D the lounge is
 * three screens tall too, but as three normal sections.
 */
const isPinned = (section: HTMLElement) =>
  getComputedStyle(section).getPropertyValue('--pinned').trim() === '1'

/**
 * How often each chapter has changed between standing still and scrolling on this screen. The change itself makes the
 * page higher or lower, which leads to the next measurement. If that ever disagrees with the one before, the page would
 * flicker without end. So a chapter that cannot decide scrolls normally, where all of it can be reached.
 */
const changes = new Map<string, number>()
let changesOn = ''
const MOST_CHANGES = 3
/** Height of the header above a text, in rem. */
const HEADER = 4.25
function settled(id: string, was: boolean, wanted: boolean) {
  if (was === wanted) return wanted
  const count = (changes.get(id) ?? 0) + 1
  changes.set(id, count)
  return count > MOST_CHANGES || wanted
}

/** Un-pins chapters whose text is higher than the screen, because its end could never be reached (BUG-010). */
function checkFit() {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
  const sections = [...document.querySelectorAll<HTMLElement>('[data-pinned]')]
  // Another screen or another size of type is a new question.
  const { width, free } = scrollState.viewport
  const screen = `${width} ${free} ${rem}`
  if (screen !== changesOn) changes.clear()
  changesOn = screen
  const before = new Set(sections.filter((section) => section.matches('[data-unpinned]')))
  // Measured as if every chapter stood still. In the other layout some parts are higher, and none would ever come back.
  sections.forEach((section) => {
    section.toggleAttribute('data-measuring', true)
    section.removeAttribute('data-unpinned')
  })
  for (const section of sections) {
    const stops = [...section.querySelectorAll<HTMLElement>('[data-stop]')]
    const parts = stops.length ? stops : [...section.querySelectorAll<HTMLElement>('[data-pinned-screen]')]
    const tooHigh = parts.some((part) => {
      // The text says how much room it needs besides its own height. Usually that is the header.
      const text =
        part.querySelector<HTMLElement>('[data-fit]') ?? part.querySelector<HTMLElement>('.low:not(.mid)')
      return (
        (text ? text.offsetHeight + Number(text.dataset.fit ?? HEADER) * rem : part.scrollHeight) >
        free + 2 + (!text && part.matches('[data-pinned-screen]') ? barRoom() : 0)
      )
    })
    section.toggleAttribute('data-unpinned', settled(section.id, before.has(section), tooHigh))
  }
  // The texts go back to where the address bar has moved them, at once. Otherwise they would slide there again.
  sections.forEach((section) => {
    section.toggleAttribute('data-measured', true)
    section.toggleAttribute('data-measuring', false)
  })
  void document.body.offsetHeight
  sections.forEach((section) => section.toggleAttribute('data-measured', false))
  const unpinned = sections.filter((section) => section.matches('[data-unpinned]')).map(({ id }) => id)
  if (unpinned.join() !== useStage.getState().unpinned.join()) useStage.setState({ unpinned })
}

/** Where the visitor is in the story, remembered so that turning the phone does not lose the place (BUG-012). */
let place: { id: string; progress: number } | null = null
let resizing = false
let resizeTimer: ReturnType<typeof setTimeout> | undefined

/** The canvas and pinned screens are as high as the screen without the address bar, see StageHost.tsx. */
function readViewport() {
  const stage = document.getElementById('stage')
  const height = stage?.offsetHeight || innerHeight
  const bar = stage?.querySelector<HTMLElement>('[data-bar]')?.offsetHeight ?? 0
  return { width: stage?.offsetWidth || innerWidth, height, free: height - bar }
}
const barRoom = () => scrollState.viewport.height - scrollState.viewport.free

function onResize() {
  readBar()
  // The address bar of a phone also causes this event, all the time. That is not a new layout.
  const { width, height, free } = readViewport()
  const known = scrollState.viewport
  if (width === known.width && height === known.height && free === known.free) return
  resizing = true
  // Wait until the window has its final size.
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(refresh, 180)
}
function returnToPlace() {
  if (!resizing) return
  const span = scrollState.chapters.find(({ id }) => id === place?.id)
  const target = span && place ? Math.round(span.start + (span.end - span.start) * place.progress) : null
  requestAnimationFrame(() => {
    if (target !== null && scrollState.y > 0) jumpTo(target)
    resizing = false
  })
}

/** How far the style sheet has moved this element after the address bar, see "low" and "mid" in globals.css. */
function movedBy(element: HTMLElement) {
  const moved = element.closest('.low, .mid')
  return moved ? parseFloat(getComputedStyle(moved).translate.split(' ')[1] ?? '0') || 0 : 0
}
/** Tells every place for a 3D object how high the text below it is, so that it can stand in the middle above it. */
function measureRooms() {
  const rooms = [...document.querySelectorAll<HTMLElement>('[data-room]')]
  const heights = rooms.map((room) =>
    Math.max(
      0,
      ...[...(room.closest('[data-pinned]')?.querySelectorAll<HTMLElement>(room.dataset.room!) ?? [])].map(
        (text) => text.offsetHeight,
      ),
    ),
  )
  rooms.forEach((room, i) => room.style.setProperty('--text', `${heights[i]}px`))
}

function measure() {
  scrollState.viewport = readViewport()
  readBar()
  checkFit()
  measureRooms()
  scrollState.length = document.documentElement.scrollHeight - scrollState.viewport.free
  scrollState.measured = true
  scrollState.chapters = [...document.querySelectorAll<HTMLElement>('[data-chapter]')].flatMap((element) => {
    const id = element.dataset.chapter ?? null
    if (!isChapterId(id)) return []
    const box = element.getBoundingClientRect()
    const pinned = isPinned(element)
    return [spanOf(id, box.top + window.scrollY, box.height, scrollState.viewport.height, pinned)]
  })
  returnToPlace()
  scrollState.anchors = Object.fromEntries(
    [...document.querySelectorAll<HTMLElement>('[data-gl-anchor]')].map((element) => {
      const box = element.getBoundingClientRect()
      // Inside a pinned screen the box does not move while scrolling, so it is measured from that screen.
      const section = element.closest<HTMLElement>('[data-pinned]')
      const pinnedScreen = section && isPinned(section) ? element.closest('[data-pinned-screen]') : null
      const top = pinnedScreen
        ? box.top - pinnedScreen.getBoundingClientRect().top - movedBy(element)
        : box.top + window.scrollY
      const size = { x: box.left, width: box.width, height: box.height, fixed: !!pinnedScreen }
      // Only the places of 3D objects move. A text is asked for where it begins while the address bar is there.
      return [
        element.dataset.glAnchor,
        element.closest('[data-room]') && pinnedScreen
          ? { ...size, y: top + scrollState.drop / 2, base: top }
          : { ...size, y: top },
      ]
    }),
  )
}

/** Moves without animation, used by page changes and test mode. */
export function jumpTo(y: number) {
  window.scrollTo(0, y)
  lenis?.scrollTo(y, { immediate: true, force: true })
  scrollState.y = window.scrollY
  scrollState.velocity = 0
}

/** Moves gently, for links to a place on the same page. */
export function glideTo(y: number) {
  const screens = (y - window.scrollY) / scrollState.viewport.height
  // While a wipe is running, a second link changes where it goes.
  const wiping = useTransition.getState().phase === 'covering'
  if (lenis && (wiping || Math.abs(screens) > GLIDE_LIMIT)) wipeTo(() => jumpTo(y))
  else if (lenis) lenis.scrollTo(y, { duration: glideSeconds(screens), easing: glideEase })
  else window.scrollTo({ top: y, behavior: testMode().freeze || lessMotion() ? 'instant' : 'smooth' })
}

/** Test mode: shows a chapter at an exact progress. */
export function jumpToChapter(section: HTMLElement, progress: number) {
  const box = section.getBoundingClientRect()
  const pinned = isPinned(section)
  const span = spanOf('c1', box.top + window.scrollY, box.height, scrollState.viewport.height, pinned)
  jumpTo(Math.round(span.start + (span.end - span.start) * progress))
}

/** Call after the page content changed. */
export function refresh() {
  // Measures the new page height. lenis.resize() would also end the movement that is going on.
  lenis?.dimensions.resize()
  measure()
}

/** Links to a chapter. Without smooth scrolling the browser jumps by itself. */
function onLink(event: MouseEvent) {
  if (!lenis || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey)
    return
  const link = event.target instanceof Element ? event.target.closest('a') : null
  const target = link?.hash && link.pathname === location.pathname ? document.querySelector(link.hash) : null
  if (!(target instanceof HTMLElement) || !target.matches('[data-chapter]')) return
  event.preventDefault()
  // Another page is already on its way.
  if (useTransition.getState().phase === 'navigating') return
  rememberLink(link!)
  history.pushState(null, '', link!.hash)
  glideTo(Math.round(target.getBoundingClientRect().top + window.scrollY))
  // The Tab key goes on from here.
  target.tabIndex = -1
  target.focus({ preventScroll: true })
}

/** Back and forward between places on this page. The browser moves the page, the focus has to follow (BUG-035). */
function onHistory() {
  cancelWipe()
  returnFocus()
}

/** True above something that can be moved sideways, for example a wide table on a small screen. */
function movesSideways(target: EventTarget | null) {
  for (let node = target instanceof Element ? target : null; node; node = node.parentElement)
    if (node.scrollWidth > node.clientWidth && /auto|scroll/.test(getComputedStyle(node).overflowX))
      return true
  return false
}

/** Wheel and trackpad: keeps the speed calm (see calm.ts). */
function onWheel(data: { deltaX: number; deltaY: number; event: Event }) {
  const { event } = data
  if (!lenis || event.type !== 'wheel' || (event as WheelEvent).ctrlKey) return true
  if (event.target instanceof Element && event.target.closest('dialog')) return true
  // Sideways is not page scrolling. The browser moves the table under the pointer (BUG-034).
  if (!data.deltaY) return true
  if (Math.abs(data.deltaX) > Math.abs(data.deltaY) && movesSideways(event.target)) return false
  data.deltaY = calmWheel(data.deltaY, lenis.targetScroll - lenis.animatedScroll, innerHeight)
  if (data.deltaY) return true
  // Nothing left to add. Without this the browser would scroll by itself.
  if (event.cancelable) event.preventDefault()
  return false
}

let running = false
/** Starts the clock once and returns a function that stops it. */
export function startScroll() {
  if (running) return () => {}
  running = true
  // Smooth wheel scrolling belongs to the 3D scenes. It loads after them, and only for a mouse: touch screens scroll
  // by themselves, and a page without 3D is best left alone. Both wishes can change while the page is open.
  let SmoothScroll: typeof Lenis | undefined
  const smooth = () => {
    lenis?.destroy()
    lenis = null
    if (!running || testMode().freeze || lessMotion() || !useStage.getState().live) return
    if (!hasMouse()) return
    if (!SmoothScroll)
      return void import('lenis').then((loaded) => {
        SmoothScroll = loaded.default
        smooth()
      })
    lenis = new SmoothScroll({
      autoRaf: false,
      lerp: SOFTNESS,
      virtualScroll: onWheel,
      prevent: (node) => node.closest('dialog') !== null,
    })
  }
  smooth()
  const stopMotion = onMotionChange(smooth)
  const stopStage = useStage.subscribe(
    (state) => state.live,
    () => {
      smooth()
      // Still pictures have just left or taken the places on the page that 3D objects are lined up with. On a slow
      // connection the page was measured with them. React needs a moment to change the page.
      requestAnimationFrame(() => requestAnimationFrame(() => running && refresh()))
    },
  )
  addEventListener('resize', onResize)
  addEventListener('click', onLink)
  addEventListener('popstate', onHistory)
  const pointer = (event: PointerEvent) => {
    scrollState.lastInput = clock.now
    // A finger scrolls the page. As a pointer it would leave every object leaning to where it touched last.
    if (event.pointerType === 'touch') return
    scrollState.pointer = {
      x: (event.clientX / scrollState.viewport.width) * 2 - 1,
      y: 1 - (event.clientY / scrollState.viewport.height) * 2,
    }
    scrollState.pointerSeen = true
  }
  measure()
  void document.fonts.ready.then(refresh)
  addEventListener('pointermove', pointer, { passive: true })
  const stopClock = everyFrame(tick)
  return () => {
    running = false
    stopClock()
    removeEventListener('pointermove', pointer)
    removeEventListener('resize', onResize)
    removeEventListener('click', onLink)
    removeEventListener('popstate', onHistory)
    stopMotion()
    stopStage()
    lenis?.destroy()
    lenis = null
  }
}
