/**
 * C6: the way sideways through the games (F31) as pure functions, for any number of games. Position 0 is the first
 * game, 1.5 is halfway between the second and the third.
 */

/** Every game rests as long as the way to the next one takes. */
const REST = 1
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const length = (count: number) => count * REST + Math.max(0, count - 1)
/** Leaves gently and arrives gently. */
const ease = (t: number) => t * t * (3 - 2 * t)

export function arenaAt(progress: number, count: number) {
  const now = clamp01(progress) * length(count)
  let position = 0
  for (let i = 1; i < count; i++) position += ease(clamp01(now - (i * REST + (i - 1))))
  return position
}
/** Progress in the middle of the rest of game i. */
export const arenaPlace = (i: number, count: number) => (i * (1 + REST) + REST / 2) / length(count)
