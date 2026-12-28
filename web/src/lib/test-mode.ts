import { isChapterId, type ChapterId } from '@/motion/chapters'
import { QUALITY_LEVELS, type QualityLevel } from '@/gl/quality'
import type { Theme } from './theme'

export type TestMode = {
  chapter: ChapterId | null
  progress: number
  freeze: boolean
  quality: QualityLevel | null
  theme: Theme | null
  rgb: number | null
  /** Shows the tournament chapter as if one was running now, or as if none was planned. */
  event: 'live' | 'none' | null
}

/** Allowed in development and in test builds only. A real production build ignores all of it. */
export const TEST_MODE_ALLOWED =
  process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_TEST_MODE === 'true'
/** Monday 28 December 2026, 20:00 in Beirut. Used when time is frozen. */
export const FROZEN_NOW = Date.UTC(2026, 11, 28, 18)

/** Reads /?chapter=c5&progress=0.6&freeze=1&quality=high&theme=night&rgb=110 (plan 13.5). */
export function parseTestMode(search: string, allowed = TEST_MODE_ALLOWED): TestMode {
  const query = new URLSearchParams(allowed ? search : '')
  const chapter = query.get('chapter')
  const quality = query.get('quality')
  const theme = query.get('theme')
  const event = query.get('event')
  const number = (key: string) =>
    query.get(key)?.trim() && Number.isFinite(Number(query.get(key))) ? Number(query.get(key)) : null
  return {
    chapter: isChapterId(chapter) ? chapter : null,
    progress: Math.min(1, Math.max(0, number('progress') ?? 0)),
    freeze: query.get('freeze') === '1',
    quality: QUALITY_LEVELS.find((level) => level === quality) ?? null,
    theme: theme === 'day' || theme === 'night' ? theme : null,
    event: event === 'live' || event === 'none' ? event : null,
    rgb: number('rgb') === null ? null : ((Math.round(number('rgb')!) % 360) + 360) % 360,
  }
}

let current: TestMode | undefined
export const testMode = (): TestMode =>
  (current ??= parseTestMode(typeof location === 'undefined' ? '' : location.search))
