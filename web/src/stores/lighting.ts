import { create } from 'zustand'
import { accentForHue, BRAND_ACCENT } from '@/lib/color'
import { RGB_KEY } from '@/lib/head-script'
import { testMode } from '@/lib/test-mode'

export const RGB_MODES = ['static', 'breathing', 'wave', 'reactive'] as const
export type RgbMode = (typeof RGB_MODES)[number]

type Lighting = {
  hue: number | null // null = Qcore green
  mode: RgbMode
  setHue: (hue: number | null) => void
  setMode: (mode: RgbMode) => void
  /** Reads saved settings after hydration. */
  hydrate: () => void
}

const show = (hue: number | null, mode: RgbMode) => {
  const accent = hue === null ? BRAND_ACCENT : accentForHue(hue)
  const root = document.documentElement
  root.style.setProperty('--accent', accent)
  root.dataset.rgb = mode
  return accent
}

/** The site is always dark. What visitors can change is the colour and the movement of the lights. */
export const useLighting = create<Lighting>((set, get) => {
  const apply = (hue: number | null, mode: RgbMode) => {
    const accent = show(hue, mode)
    set({ hue, mode })
    try {
      localStorage.setItem(RGB_KEY, JSON.stringify({ hue, mode, accent }))
    } catch {
      // Private windows can refuse storage; the setting then lasts for this visit only.
    }
  }
  return {
    hue: null,
    mode: 'static',
    setHue: (hue) => apply(hue, get().mode),
    setMode: (mode) => apply(get().hue, mode),
    hydrate: () => {
      const test = testMode()
      if (test.freeze || test.rgb !== null) {
        // Test mode shows an exact state and must not change what the visitor saved.
        show(test.rgb, 'static')
        set({ hue: test.rgb })
        return
      }
      try {
        const saved = JSON.parse(localStorage.getItem(RGB_KEY) ?? 'null')
        if (!saved) return
        set({
          hue: Number.isFinite(saved.hue) ? saved.hue : null,
          mode: RGB_MODES.includes(saved.mode) ? saved.mode : 'static',
        })
      } catch {
        // Damaged values are ignored, so the lights stay green.
      }
    },
  }
})
