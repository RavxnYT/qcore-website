// Apart from timeline.ts, so that the page does not load anything from the 3D scene.
import { smoothstep } from '../desk/path'

/** When each screen of C8 can be read, and the progress in the middle of it for the Tab key. */
export const EVENT_STOPS = [
  { from: -1, to: 0.34 },
  { from: 0.5, to: 2 },
] as const
export const EVENT_PLACES = [0.1, 0.95] as const

/** How much of a bracket line has run into the next one, 0 to 1. The first round leaves first. */
export const drainedAt = (p: number, round: number) => {
  const start = 0.27 + round * 0.022
  return smoothstep(start, start + 0.06, p)
}
/** Money and places count up from 0 to 1 while the lamp comes on (F35). */
export const countAt = (p: number) => 1 - (1 - smoothstep(0.5, 0.66, p)) ** 2
