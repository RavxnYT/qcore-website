import { smoothstep } from '../desk/path'

/**
 * C3 as pure functions. entry: 0 when the chapter enters at the bottom of the screen, 1 when it is pinned.
 * progress: 0 to 1 while it is pinned.
 */
export const shapesAt = (entry: number, progress: number) => ({
  /** Loose dust gathers into the Q while the chapter arrives. */
  gather: smoothstep(0.15, 0.9, entry),
  // Every shape rests for at least as long as it takes to read its text. The owner asked for longer pauses.
  toBall: smoothstep(0.2, 0.33, progress),
  toCrosshair: smoothstep(0.6, 0.73, progress),
  /** The ball rolls into place and keeps turning a little. */
  roll: (1 - smoothstep(0.21, 0.37, progress)) * -2.4 + smoothstep(0.37, 0.7, progress) * 0.5,
})
/** Until here the text beside the Q can be read. */
export const LEAD_UNTIL = 0.22
/** When each text can be read, as ranges of the progress. */
export const SHAPE_STOPS = [
  { from: 0.29, to: 0.64 },
  { from: 0.7, to: 2 },
] as const
/** Progress in the middle of each text, for the Tab key. */
export const SHAPE_PLACES = [0.47, 0.92] as const
