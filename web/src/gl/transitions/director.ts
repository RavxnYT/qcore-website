import { create } from 'zustand'
import { cleanPath } from '@/lib/base-path'
import { lessMotion } from '@/lib/motion'
import { testMode } from '@/lib/test-mode'
import { scrollState } from '@/motion/scroll-state'
import { animate, easeIn, easeOut, linear } from '@/motion/loop'
import { useStage } from '@/stores/stage'
import { showToast } from '@/stores/toast'
import { clipPath, STYLE_INDEX, styleFor, TIMING, type Direction, type TransitionStyle } from './shapes'

type Phase = 'idle' | 'covering' | 'navigating' | 'revealing'
export const useTransition = create<{ phase: Phase; slow: boolean }>(() => ({ phase: 'idle', slow: false }))

/** Read by the 3D canvas each frame. Plain values, because they change many times per second. */
export const transitionState = { style: 0, hidden: 0, direction: 1 as Direction }

const SLOW_AFTER = 1200
const GIVE_UP_AFTER = 8000

let push: (href: string) => void = (href) => location.assign(href)
let style: TransitionStyle = 'fade'
/** Where the visitor goes behind the transition: another page, or a place on this page. The last click wins. */
let target: string | (() => void) | null = null
let slowTimer: ReturnType<typeof setTimeout> | undefined
let giveUpTimer: ReturnType<typeof setTimeout> | undefined
let stopMoving = () => {}
let backupTimer: ReturnType<typeof setTimeout> | undefined

const page = () => document.getElementById('page')
const pathOf = (href: string) => cleanPath(new URL(href, location.href).pathname)
const isHere = (href: string) => pathOf(href) === cleanPath(location.pathname)

function paint(hidden: number, direction: Direction) {
  transitionState.style =
    hidden > 0 && hidden < 1 ? STYLE_INDEX[style] : hidden >= 1 ? transitionState.style : 0
  transitionState.hidden = hidden
  transitionState.direction = direction
  const element = page()
  if (!element) return
  if (hidden <= 0) {
    element.style.clipPath = ''
    element.style.opacity = ''
    element.style.pointerEvents = ''
    return
  }
  if (style === 'fade') element.style.opacity = String(1 - hidden)
  else {
    // The clip is measured from the top of the page element, the shape from the top of the screen.
    const top = -element.getBoundingClientRect().top
    // As large as the canvas, which draws the light along the same edge.
    const { width, height } = scrollState.viewport
    element.style.clipPath = clipPath(style, hidden, direction, { width, height, top })
  }
  element.style.pointerEvents = 'none'
}

function run(from: number, to: number, direction: Direction, seconds: number, done: () => void) {
  stopMoving()
  stopGlitch()
  clearTimeout(backupTimer)
  const finish = () => {
    stopMoving()
    clearTimeout(backupTimer)
    paint(to, direction)
    done()
  }
  if (testMode().freeze) return finish()
  // Animation frames can stop, for example in a covered window. The page must never stay hidden because of that.
  backupTimer = setTimeout(finish, seconds * 1000 + 700)
  paint(from, direction)
  const ease = direction === 1 ? easeIn : easeOut
  stopMoving = animate({ from, to, seconds, ease }, (hidden) => paint(hidden, direction), finish)
}

/** Test mode: holds a transition at an exact point, so its shapes can be checked in a screenshot. */
export function holdForTest(name: TransitionStyle, hidden: number, direction: Direction) {
  stopMoving()
  style = name
  paint(hidden, direction)
}

function clearTimers() {
  clearTimeout(slowTimer)
  clearTimeout(giveUpTimer)
}

function reveal() {
  clearTimers()
  target = null
  useTransition.setState({ phase: 'revealing', slow: false })
  run(transitionState.hidden || 1, 0, -1, TIMING[style].reveal, () =>
    useTransition.setState({ phase: 'idle' }),
  )
}

let stopGlitch = () => {}
let lastGlitch = -Infinity
/** Seconds between two of them, so that scrolling back and forth never flickers (plan 17). */
const GLITCH_PAUSE = 2
/** A short disturbance of the 3D picture between two chapters (F28). The texts of the page stay as they are. */
export function glitchOnce() {
  const now = performance.now() / 1000
  const { level } = useStage.getState()
  if (useTransition.getState().phase !== 'idle' || testMode().freeze || lessMotion()) return
  if (now - lastGlitch < GLITCH_PAUSE) return
  lastGlitch = now
  const show = (hidden: number) =>
    Object.assign(transitionState, { style: hidden ? STYLE_INDEX.glitch : 0, hidden, direction: 1 })
  // Shorter and lighter on phones.
  const [to, seconds] = level === 'low' ? [0.6, 0.2] : [0.95, 0.32]
  stopGlitch = animate({ from: 0.05, to, seconds, ease: linear }, show, () => show(0))
}

export const setRouter = (next: (href: string) => void) => void (push = next)

/** Changes page with a transition. Clicking another link meanwhile simply changes the destination. */
export function go(href: string) {
  const { phase } = useTransition.getState()
  // Same page: only a section link or filter, so there is nothing to hide.
  if (phase === 'idle' && isHere(href)) return push(href)
  if (!navigator.onLine) return showToast('You are offline. Check your connection and try again.')
  if (phase === 'navigating') {
    target = href
    return push(href)
  }
  cover(href, styleFor(pathOf(href)))
}

/** Moves to another place on the same page behind the wipe, for ways that are too long to scroll. */
export const wipeTo = (move: () => void) => cover(move, 'wipe')

/** The visitor went back while the page was being covered, so the way to the new place ends here. */
export function cancelWipe() {
  if (useTransition.getState().phase === 'covering' && typeof target === 'function') reveal()
}

/** Hides the page and then goes to the target. A click while it is being hidden only changes the target. */
function cover(to: NonNullable<typeof target>, look: TransitionStyle) {
  target = to
  const { phase } = useTransition.getState()
  if (phase === 'covering' || phase === 'navigating') return
  style = lessMotion() ? 'fade' : look
  useTransition.setState({ phase: 'covering' })
  run(transitionState.hidden, 1, 1, TIMING[style].cover, leave)
}

/** The page is hidden now. */
function leave() {
  if (typeof target === 'function') {
    const move = target
    move()
    // The new place is drawn once before it is shown. Another click can still come in between (BUG-033).
    return void requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (useTransition.getState().phase !== 'covering') return
        if (target === move) reveal()
        else leave()
      }),
    )
  }
  if (!target) return reveal()
  if (isHere(target)) {
    push(target)
    return reveal()
  }
  useTransition.setState({ phase: 'navigating' })
  slowTimer = setTimeout(() => useTransition.setState({ slow: true }), SLOW_AFTER)
  giveUpTimer = setTimeout(() => {
    reveal()
    showToast('That page is taking too long. Please try again.')
  }, GIVE_UP_AFTER)
  push(target)
}

/** Called before the browser paints a new page. Returns true when the visitor came through a link here. */
export function arrive(path: string) {
  const { phase } = useTransition.getState()
  if (phase === 'navigating') {
    reveal()
    return true
  }
  // Back, forward, or a link without transition: only the entrance plays.
  stopMoving()
  clearTimers()
  target = null
  style = lessMotion() ? 'fade' : styleFor(path)
  transitionState.hidden = 1
  useTransition.setState({ phase: 'revealing', slow: false })
  run(1, 0, -1, TIMING[style].reveal, () => useTransition.setState({ phase: 'idle' }))
  return false
}
