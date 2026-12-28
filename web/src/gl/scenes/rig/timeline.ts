import { smoothstep } from '../desk/path'

/**
 * C5 as pure functions of the scroll progress, so it plays backwards exactly.
 * The dark PC turns, a scan line makes its case transparent, the parts fly out and get their names, then everything
 * snaps back together and the PC switches on.
 */
export const RIG_PARTS = ['case', 'board', 'cpu', 'cooler', 'gpu', 'ram', 'ssd', 'psu'] as const
export type RigPartId = (typeof RIG_PARTS)[number]

/** The order in which the parts leave. The big ones that cover others go first, and come back last. */
const LEAVE: readonly RigPartId[] = ['gpu', 'cooler', 'case', 'ram', 'psu', 'cpu', 'ssd', 'board']
const OUT = { from: 0.27, to: 0.5, share: 0.6 }
const BACK = { from: 0.76, to: 0.89, share: 0.55 }

/** Starts gently, brakes gently. */
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
/** Leaves slowly and arrives with a click. */
const snap = (t: number) => t ** 3.2
const share = (from: number, to: number, value: number) =>
  Math.min(1, Math.max(0, (value - from) / (to - from)))
/** One of several movements that overlap in time. */
const staggered = (range: typeof OUT, order: number, count: number, progress: number) => {
  const length = (range.to - range.from) * range.share
  const start = range.from + ((range.to - range.from - length) * order) / Math.max(1, count - 1)
  return share(start, start + length, progress)
}

/** How far a part has left its place, 0 to 1. */
export function apartOf(part: RigPartId, progress: number) {
  const order = LEAVE.indexOf(part)
  const last = LEAVE.length
  return ease(staggered(OUT, order, last, progress)) - snap(staggered(BACK, last - 1 - order, last, progress))
}
/** How far the line of the label at this place in the list is drawn. */
export const lineOf = (index: number, count: number, progress: number) =>
  ease(staggered({ from: 0.45, to: 0.63, share: 0.45 }, index, count, progress)) *
  (1 - smoothstep(0.71, 0.77, progress))

export const rigAt = (progress: number) => ({
  /** The whole PC gives room to the parts, 0 to 1. */
  open: smoothstep(0.24, 0.48, progress) * (1 - smoothstep(0.78, 0.9, progress)),
  /** The glass slides away before the scan starts and closes last. */
  glass: smoothstep(0.13, 0.22, progress) * (1 - smoothstep(0.9, 0.945, progress)),
  /** Share of the case that the scan line has already passed, from the top. */
  scan: smoothstep(0.18, 0.3, progress) * (1 - smoothstep(0.87, 0.92, progress)),
  /** Light on the parts, so that everybody can see them, not only the pointer. */
  studio: smoothstep(0.24, 0.42, progress) * (1 - 0.84 * smoothstep(0.86, 0.95, progress)),
  /** The PC is switched on. */
  power: smoothstep(0.94, 0.965, progress),
  /** Angle around the upright axis: most of a turn in the dark, then almost still. */
  turn:
    -0.62 -
    3.5 * (1 - smoothstep(-0.35, 0.2, progress)) +
    0.24 * smoothstep(0.3, 0.8, progress) -
    0.2 * smoothstep(0.76, 0.95, progress),
})

/** When each text can be read, as ranges of the progress. */
export const RIG_STOPS = { intro: { from: -1, to: 0.21 }, end: { from: 0.89, to: 2 } } as const
/** Progress at which the names can be read, for still pictures and tests. */
export const RIG_NAMES_AT = 0.67
