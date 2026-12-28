/** Rules for smooth scrolling with a mouse or trackpad. Everything counts in screen heights, so it feels equal on every screen. */

/** The page never moves faster than this many screens per second, however hard the wheel is spun. */
export const TOP_SPEED = 1.7
/** Share of the remaining way that is covered in one 60th of a second. Smaller is softer and slower. */
export const SOFTNESS = 0.09
/** The page follows the wheel at a speed that grows with the remaining way, so this way sets the top speed. */
export const LONGEST_LEAD = TOP_SPEED / (SOFTNESS * 60)

/**
 * How much of a wheel movement counts. `ahead` is the way that is still to go from earlier movements. What would go
 * beyond the longest lead is dropped, so the page also stops soon after the hand stops.
 */
export function calmWheel(delta: number, ahead: number, screen: number) {
  const most = LONGEST_LEAD * screen
  // Turning around counts at once and does not first have to catch up with the old direction.
  const start = Math.sign(delta) === Math.sign(ahead) ? ahead : 0
  const next = Math.min(most, Math.max(-most, start + delta))
  return next - ahead
}

/** Links to a place on the same page: near ones glide, far ones change with a wipe instead of racing past everything. */
export const GLIDE_LIMIT = 2.5
export const glideSeconds = (screens: number) => Math.max(0.7, Math.abs(screens) / 1.1)
/** Starts and ends gently. */
export const glideEase = (t: number) => (1 - Math.cos(Math.PI * t)) / 2

/** One slow frame must not become one big step. The movement takes a little longer instead. */
export const steadyStep = (delta: number) => Math.min(delta, 1 / 30)
