import { MOTION_KEY } from './head-script'

/**
 * Less motion comes from the device or from the switch in the menu (plan 17). Both end in one attribute on <html>,
 * which the script in <head> sets before the first paint. CSS and scripts read only this attribute.
 */
export type MotionChoice = 'auto' | 'less'
const CHANGED = 'qcore:motion'

export const lessMotion = () => document.documentElement.dataset.motion === 'less'
export const onMotionChange = (listener: () => void) => {
  addEventListener(CHANGED, listener)
  return () => removeEventListener(CHANGED, listener)
}
export function motionChoice(): MotionChoice {
  try {
    return localStorage.getItem(MOTION_KEY) === 'less' ? 'less' : 'auto'
  } catch {
    return 'auto'
  }
}

export function applyMotion() {
  const less = motionChoice() === 'less' || matchMedia('(prefers-reduced-motion: reduce)').matches
  if (less) document.documentElement.dataset.motion = 'less'
  else delete document.documentElement.dataset.motion
  dispatchEvent(new Event(CHANGED))
}
export function setMotionChoice(choice: MotionChoice) {
  try {
    localStorage.setItem(MOTION_KEY, choice)
  } catch {
    // Storage can be blocked. Then only the wish of the device counts.
  }
  applyMotion()
}

/** Runs an effect only while motion is welcome, and starts or stops it when that changes. */
export function withMotion(setup: () => void | (() => void)) {
  let cleanup: void | (() => void)
  const update = () => {
    cleanup?.()
    cleanup = lessMotion() ? undefined : setup()
  }
  update()
  const stop = onMotionChange(update)
  return () => {
    stop()
    cleanup?.()
  }
}
