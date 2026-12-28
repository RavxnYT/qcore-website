import { smoothstep } from '../desk/path'
import { TABLE } from '../lounge/plan'
import { BREAK_ENDS } from './recording'

/** C7 as pure functions of the scroll progress, so scrolling back plays everything exactly in reverse. */

/** The cue touches the white ball. */
export const HIT = 0.17
/** All balls lie still. */
export const STILL = 0.6
/** The first line starts to straighten, the last one is in its place. */
const STRAIGHT = [0.66, 0.87] as const
/** How long one line takes. */
const TURN = 0.13
const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * Time in the recording. The hit plays in slow motion: at first many pixels of scrolling for a few hundredths of a
 * second, later more and more, because the balls themselves become slower.
 */
export const timeAt = (p: number) => BREAK_ENDS * clamp01((p - HIT) / (STILL - HIT)) ** 2.4
/** Distance between the tip of the cue and the white ball in metres. Below 0 it follows the ball for a moment. */
export function cueAt(p: number) {
  const back = smoothstep(0.03, 0.115, p) * 0.17
  const push = clamp01((p - 0.115) / (HIT - 0.115)) ** 2
  const away = smoothstep(HIT + 0.01, HIT + 0.13, p)
  return {
    gap: p < HIT ? mix(0.016 + back, 0, push) : -0.045 * smoothstep(HIT, HIT + 0.012, p) + away * 0.75,
    lift: away * 0.12,
    shown: 1 - smoothstep(HIT + 0.05, HIT + 0.12, p),
  }
}
/** How far a line is on its way from the table to the bracket, 0 to 1. The first round goes first. */
export function straightAt(p: number, round: number, inRound: number) {
  const start = STRAIGHT[0] + (STRAIGHT[1] - STRAIGHT[0] - TURN) * ((round + inRound * 0.8) / 3.8)
  const t = clamp01((p - start) / TURN)
  // Heavy: slow to start, gentle at the end (--ease-heavy).
  return t * t * t * (t * (6 * t - 15) + 10)
}
/** The table goes dark and disappears while the lines leave it. */
export const tableAt = (p: number) => 1 - smoothstep(0.66, 0.78, p)

/** Height of the floating header with its distance to the screen, in pixels. */
const HEADER = 84
/** Height of the view at a distance of one metre, for the camera of the site (35 degrees). */
const VIEW = 2 * Math.tan((17.5 * Math.PI) / 180)

export type Shot = {
  /** Point on the table in the middle of the view. */
  x: number
  z: number
  /** Turn around the table and angle to the table top, in radians. PI / 2 looks straight down. */
  yaw: number
  pitch: number
  distance: number
  /** Where that point is on the screen, in shares of the view height from its middle. */
  right: number
  up: number
}
/**
 * The camera: low behind the white ball at first, then it rises while the balls fly, until it looks straight down.
 * Upright screens see the table upright. `height` is the canvas, `free` the part that no address bar covers, and
 * `textTop` is where the first text begins on small screens, all in pixels.
 */
export function shotAt(p: number, width: number, height: number, free: number, textTop?: number): Shot {
  const tall = width < height
  const beside = width >= 1024 || width / free > 1.5
  const rise = smoothstep(HIT - 0.03, 0.5, p)
  const header = HEADER / height
  const bar = (height - free) / height

  // Straight down: the whole table below the header.
  const [across, along] = tall ? [TABLE.width, TABLE.length] : [TABLE.length, TABLE.width]
  const room = free / height - header - 0.025
  const top = Math.max((along * 1.02) / room, (across * 1.05 * height) / width) / VIEW

  // Low: from behind the white ball to the rack, in the free part of the screen beside or above the text.
  const above = beside ? room : Math.max(0.25, (textTop ?? free * 0.7) / height - header)
  const low = beside ? mix(2.15, 2.5, clamp01(1.9 - width / height)) : 2.3 / Math.min(1.15, above * 1.5)
  const lowUp = beside ? -0.05 : 0.5 - header - above * 0.47
  return {
    x: mix(beside ? -0.1 : -0.13, 0, rise),
    z: 0,
    yaw: mix(beside ? -1.27 : -1.38, tall ? -Math.PI / 2 : 0, rise),
    pitch: mix(beside ? 0.42 : 0.6, Math.PI / 2, rise),
    distance: Math.exp(mix(Math.log(low), Math.log(top), rise)),
    right: mix(beside ? (width / height) * (width >= 1280 ? 0.225 : 0.28) : 0, 0, rise),
    up: mix(lowUp, (bar - header) / 2, rise),
  }
}
