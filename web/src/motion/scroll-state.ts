import { BEFORE_PIN } from '@/gl/scenes/lounge/plan'
import type { ChapterId } from './chapters'

export type ChapterSpan = {
  id: ChapterId
  start: number
  end: number
  top: number
  bottom: number
  pinned: boolean
}

export type Anchor = {
  x: number
  y: number
  width: number
  height: number
  /** Inside a screen that stands still. */
  fixed: boolean
  /** Place while the address bar is there, for things that move when it slides away. */
  base?: number
}

/**
 * One plain object shared by the page and the 3D scenes. It changes many times per second,
 * so it must never become React state (plan 13.2).
 */
export const scrollState = {
  y: 0,
  /** Screen heights per second, smoothed. */
  velocity: 0,
  /** Size of the canvas. `free` is the part of the height that the address bar of a phone never covers. */
  viewport: { width: 1, height: 1, free: 1 },
  /**
   * How far the address bar of a phone has slid away, in pixels. Texts follow it down to the edge of the screen (class
   * "low"), and the 3D objects follow by half of it, so they stay in the middle between header and text.
   */
  drop: 0,
  /** -1 to 1, y up. */
  pointer: { x: 0, y: 0 },
  /** False until a pointer has moved, so touch screens have no invisible pointer in the middle. */
  pointerSeen: false,
  lastInput: 0,
  chapters: [] as ChapterSpan[],
  /** How far the page can be scrolled. */
  length: 0,
  /** True after the page was measured for the first time. */
  measured: false,
  /** Page boxes that a 3D object is lined up with, in page pixels. */
  anchors: {} as Record<string, Anchor>,
  /** True while something opaque, such as the full-screen menu, hides the canvas. */
  covered: false,
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

/**
 * How far a chapter is scrolled, 0 to 1. A tall chapter runs from "its top reaches the screen top"
 * to "its bottom reaches the screen bottom". A short one runs until it has left the screen.
 */
export function spanOf(
  id: ChapterId,
  top: number,
  height: number,
  screen: number,
  pinned = false,
): ChapterSpan {
  const length = pinned || height > screen * 1.5 ? height - screen : height
  return { id, start: top, end: top + Math.max(1, length), top, bottom: top + height, pinned }
}
export function chapterProgress(id: ChapterId, y = scrollState.y) {
  const span = scrollState.chapters.find((chapter) => chapter.id === id)
  return span ? clamp01((y - span.start) / (span.end - span.start)) : 0
}

/**
 * How far the walk into the lounge has gone, 0 to 1. It starts while the monitor is still in view, so the
 * picture on the monitor is already moving, and it does not pause between chapters C1 and C2.
 */
export function loungeProgress(spans: ChapterSpan[], y: number) {
  const from = spans.find((span) => span.id === 'c1')
  const to = spans.find((span) => span.id === 'c2')
  if (!from || !to) return 0
  // Before C2 is pinned the walk covers a fixed share, so captions and camera agree on every screen size.
  const start = from.start + (from.end - from.start) * 0.45
  if (y < to.start) return BEFORE_PIN * clamp01((y - start) / Math.max(1, to.start - start))
  return BEFORE_PIN + (1 - BEFORE_PIN) * clamp01((y - to.start) / Math.max(1, to.end - to.start))
}

/** Which chapter covers the middle of the screen, and how far the next one has blended in (0 to 1). */
export function chapterBlend(spans: ChapterSpan[], y: number, screen: number) {
  if (!spans.length) return null
  const middle = y + screen / 2
  const index = Math.max(
    0,
    spans.findLastIndex((span) => span.top <= middle),
  )
  const current = spans[index]!
  const next = spans[index + 1]
  // Backgrounds blend over the last 40% of a screen before the next chapter.
  const mix = next ? clamp01(1 - (next.top - middle) / (screen * 0.4)) : 0
  return { current: current.id, next: next?.id ?? null, mix }
}

/** Chapters that need their 3D scene: anything visible, or less than 1.5 screens below. */
export const chaptersNear = (spans: ChapterSpan[], y: number, screen: number) =>
  spans
    .filter((span) => span.bottom > y && span.top < y + screen * 2.5)
    .map((span) => span.id)
    .slice(0, 3)
