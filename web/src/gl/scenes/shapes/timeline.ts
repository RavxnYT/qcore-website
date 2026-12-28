import { smoothstep } from '../desk/path'

/**
 * C3 as pure functions. entry: 0 when the chapter enters at the bottom of the screen, 1 when it is pinned.
 * progress: 0 to 1 while it is pinned.
 */
export const shapesAt = (entry: number, progress: number) => ({
  /** Loose dust gathers into the Q while the chapter arrives. */
  gather: smoothstep(0.35, 1, entry),
  toBall: smoothstep(0.1, 0.36, progress),
  toCrosshair: smoothstep(0.56, 0.82, progress),
  /** The ball rolls into place and keeps turning a little. */
  roll: (1 - smoothstep(0.12, 0.42, progress)) * -2.4 + smoothstep(0.42, 0.8, progress) * 0.5,
})
/** When each text can be read, as ranges of the progress. */
export const SHAPE_STOPS = [
  { from: 0.27, to: 0.62 },
  { from: 0.74, to: 2 },
] as const
/** Progress in the middle of each text, for the Tab key. */
export const SHAPE_PLACES = [0.47, 0.92] as const
