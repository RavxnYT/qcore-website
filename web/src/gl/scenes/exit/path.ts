import { smoothstep } from '../desk/path'
import { EYE } from '../lounge/plan'

/**
 * C11 as pure functions of the scroll progress: the camera flies through the opening of a giant Q and stops at the desk
 * of the first chapter. Metres along the line on which the camera moves; 0 is the opening.
 */

/** Height of the sign, and how much thicker it is than the usual one. Its opening is a short tunnel. */
export const GATE = { height: 2.2, thick: 2.1 }
/** Where the camera stops behind the opening. */
export const BEHIND = 1.75
/** The flight, as a part of the chapter. Before and after it a text can be read. */
const FLIGHT = [0.17, 0.74] as const
/** Half the height of the view at a distance of one metre, for the camera of the site (35 degrees). */
const HALF = Math.tan((17.5 * Math.PI) / 180)

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
/** Starts and stops without a jerk. */
const smoother = (t: number) => t * t * t * (t * (6 * t - 15) + 10)

/** Distance at which the sign is as high as `share` of the view. */
export const startDistance = (share: number) => GATE.height / (2 * HALF * share)
/** Place of the camera: below 0 in front of the opening, above 0 behind it. */
export const alongAt = (p: number, start: number) =>
  -start + (start + BEHIND) * smoother(clamp01((p - FLIGHT[0]) / (FLIGHT[1] - FLIGHT[0])))
/** The opening is closed at first and shows only the page behind it. 1 when it is as large as the sign allows. */
export const openAt = (p: number) => smoothstep(0.01, 0.13, p)

type Point = { x: number; y: number }
/**
 * How far the picture is moved sideways, in shares of half the view. At first the middle of the sign stands on `sign`,
 * in the opening the camera looks straight ahead, and at the end the monitor stands on `desk`.
 */
export function slideAt(along: number, start: number, sign: Point, desk: Point): Point {
  const before = 1 - smoothstep(-start, -start * 0.12, along)
  const after = smoothstep(0.1, BEHIND, along)
  // The camera moves toward the opening, which is above the middle of the sign.
  const middle = -(EYE * GATE.height) / (start * HALF)
  return { x: sign.x * before + desk.x * after, y: (sign.y - middle) * before + desk.y * after }
}
