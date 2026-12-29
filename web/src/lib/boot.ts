import { BOOT_KEY } from './head-script'

/**
 * C0: the logo draws itself while the 3D engine loads (plan C0). The script in <head> starts it and ends it
 * after 1.8 seconds at the latest. Here the real loading steps move it forward.
 */
export const BOOT_STEPS = {
  pageReady: 0.25,
  engineLoaded: 0.55,
  scenesLoaded: 0.85,
  firstPicture: 1,
} as const

const root = () => document.documentElement
export const isBooting = () => root().dataset.boot === 'on'

export function bootStep(step: keyof typeof BOOT_STEPS) {
  if (!isBooting()) return
  const now = Number(root().style.getPropertyValue('--boot')) || 0
  root().style.setProperty('--boot', String(Math.max(now, BOOT_STEPS[step])))
}

export function endBoot() {
  if (isBooting()) root().dataset.boot = 'done'
  try {
    sessionStorage.setItem(BOOT_KEY, '1')
  } catch {
    // Without storage the drawing simply plays again on the next visit to the home page.
  }
}
