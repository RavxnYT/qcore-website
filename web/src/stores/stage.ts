import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { ActiveQuality, QualityChoice, QualityLevel } from '@/gl/quality'
import { lowerQuality } from '@/gl/quality'
import { GRAPHICS_KEY } from '@/lib/head-script'
import type { ChapterId } from '@/motion/chapters'

const KEY = GRAPHICS_KEY

type StageState = {
  choice: QualityChoice
  /** What the device can do, found once per visit. null until it is known. */
  detected: QualityLevel | null
  /** What is really used now. null until it is known. */
  level: QualityLevel | null
  /** Chapters whose 3D scene should be loaded. */
  near: ChapterId[]
  failed: boolean
  /** The device asks for less motion or less data. Then there is no 3D, whatever was chosen before. */
  blocked: 'motion' | 'data' | null
  /** Chapters that do not stand still while scrolling, because their text is higher than the screen. */
  unpinned: string[]
  /** 3D is wanted but not there: it loads very slowly, or the graphics chip was lost. Still pictures fill the gap. */
  waiting: boolean
  /** The 3D picture can be seen. */
  live: boolean
  /** True when a test address fixed the level, so it must not change by itself. */
  locked: boolean
  setChoice: (choice: QualityChoice) => void
  setDetected: (level: QualityLevel) => void
  setBlocked: (blocked: 'motion' | 'data' | null) => void
  force: (level: QualityLevel, locked?: boolean) => void
  slowDown: (fps: number) => void
  fail: () => void
}

type Rules = Pick<StageState, 'choice' | 'detected' | 'failed' | 'blocked'>
/** The only place that decides about 3D. A wish of the device beats a choice in the menu, a failure beats both. */
const resolve = ({ choice, detected, failed, blocked }: Rules): QualityLevel | null =>
  failed || blocked ? 'off' : choice === 'auto' ? detected : choice

const savedChoice = (): QualityChoice => {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'high' || saved === 'low' || saved === 'off') return saved
  } catch {
    // Use Auto.
  }
  return 'auto'
}

export const useStage = create<StageState>()(
  subscribeWithSelector((set, get) => ({
    choice: 'auto',
    detected: null,
    level: null,
    near: [],
    unpinned: [],
    failed: false,
    blocked: null,
    waiting: false,
    live: false,
    locked: false,
    setChoice: (choice) => {
      try {
        localStorage.setItem(KEY, choice)
      } catch {
        // Storage can be blocked; the choice then lasts for this visit.
      }
      set({ choice, level: resolve({ ...get(), choice }) })
    },
    setDetected: (detected) => {
      const choice = savedChoice()
      set({ detected, choice, level: resolve({ ...get(), choice, detected }) })
    },
    setBlocked: (blocked) => {
      const choice = savedChoice()
      set({ blocked, choice, level: resolve({ ...get(), choice, blocked }) })
    },
    force: (level, locked = false) => set({ detected: level, level: get().failed ? 'off' : level, locked }),
    slowDown: (fps) => {
      const { level, choice, locked } = get()
      // A level picked by hand is respected.
      if (locked || choice !== 'auto' || !level || level === 'off') return
      const next = lowerQuality(level as ActiveQuality, fps)
      set({ level: next, detected: next })
    },
    fail: () => set({ failed: true, waiting: false, live: false, level: 'off' }),
  })),
)
