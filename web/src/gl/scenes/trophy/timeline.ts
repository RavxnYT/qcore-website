import { smoothstep } from '../desk/path'

/** C8 as pure functions of the scroll progress: the bracket gives way, then the trophy film (F11). */

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

/** Turn of the cup when it is still dark. At 0 its front looks at the visitor. */
const START = -2.5
export function trophyAt(p: number) {
  const way = clamp01((p - 0.35) / 0.53)
  return {
    /** The dark shape with an edge of light. */
    shape: smoothstep(0.35, 0.43, p),
    /** The lamp above it. */
    lamp: smoothstep(0.45, 0.58, p),
    /** It slows down until it stands still. */
    turn: START * (1 - way) ** 2.2,
    /** How much of the logo is engraved, from the top. */
    engraved: clamp01((p - 0.8) / 0.12),
  }
}
