import { create } from 'zustand'
import { accentForHue, BRAND_ACCENT } from '@/lib/color'
import { testMode } from '@/lib/test-mode'
import { resolveTheme, RGB_KEY, THEME_KEY, type Theme, type ThemeChoice } from '@/lib/theme'

export const RGB_MODES = ['static', 'breathing', 'wave', 'reactive'] as const
export type RgbMode = (typeof RGB_MODES)[number]

type Lighting = {
  choice: ThemeChoice
  theme: Theme
  hue: number | null // null = Qcore green
  mode: RgbMode
  setChoice: (choice: ThemeChoice) => void
  setHue: (hue: number | null) => void
  setMode: (mode: RgbMode) => void
  /** Reads saved settings after hydration and keeps Auto in step with the clock. */
  hydrate: () => void
  tick: () => void
}

const save = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Private windows can refuse storage; the setting then lasts for this visit only.
  }
}

export const useLighting = create<Lighting>((set, get) => {
  const applyTheme = (choice: ThemeChoice) => {
    const theme = resolveTheme(choice, new Date())
    document.documentElement.dataset.theme = theme
    set({ choice, theme })
  }
  const applyRgb = (hue: number | null, mode: RgbMode) => {
    const accent = hue === null ? BRAND_ACCENT : accentForHue(hue)
    const root = document.documentElement
    root.style.setProperty('--accent-night', accent.night)
    root.style.setProperty('--accent-day', accent.day)
    root.dataset.rgb = mode
    set({ hue, mode })
    save(RGB_KEY, JSON.stringify({ hue, mode, accent }))
  }
  return {
    choice: 'auto',
    theme: 'night',
    hue: null,
    mode: 'static',
    setChoice: (choice) => {
      save(THEME_KEY, choice)
      applyTheme(choice)
    },
    setHue: (hue) => applyRgb(hue, get().mode),
    setMode: (mode) => applyRgb(get().hue, mode),
    hydrate: () => {
      const test = testMode()
      if (test.freeze || test.theme || test.rgb !== null) {
        // Test mode shows an exact state and must not change what the visitor saved.
        applyTheme(test.theme ?? 'night')
        const accent = test.rgb === null ? BRAND_ACCENT : accentForHue(test.rgb)
        document.documentElement.style.setProperty('--accent-night', accent.night)
        document.documentElement.style.setProperty('--accent-day', accent.day)
        document.documentElement.dataset.rgb = 'static'
        set({ hue: test.rgb })
        return
      }
      try {
        const choice = localStorage.getItem(THEME_KEY)
        applyTheme(choice === 'day' || choice === 'night' ? choice : 'auto')
        const saved = JSON.parse(localStorage.getItem(RGB_KEY) ?? 'null')
        if (!saved) return
        set({
          hue: Number.isFinite(saved.hue) ? saved.hue : null,
          mode: RGB_MODES.includes(saved.mode) ? saved.mode : 'static',
        })
      } catch {
        applyTheme('auto')
      }
    },
    tick: () => {
      if (get().choice === 'auto' && resolveTheme('auto', new Date()) !== get().theme) applyTheme('auto')
    },
  }
})
