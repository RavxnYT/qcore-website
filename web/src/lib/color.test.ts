import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { accentForHue, BRAND_ACCENT, contrast } from './color'

const css = readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8')
const token = (theme: 'night' | 'day', name: string) => {
  const block = css.split(`[data-theme='${theme}']`)[1]?.split('}')[0] ?? ''
  const value = block.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1]
  if (!value) throw new Error(`--${name} missing in ${theme}`)
  return value
}

describe('RGB lighting', () => {
  it('keeps accent text readable for all 360 hues, in both themes', () => {
    const accents = [BRAND_ACCENT, ...Array.from({ length: 360 }, (_, hue) => accentForHue(hue))]
    const failures = accents.flatMap((accent, index) =>
      (['night', 'day'] as const).flatMap((theme) =>
        ['bg', 'surface']
          .filter((name) => contrast(accent[theme], token(theme, name)) < 4.5)
          .map((name) => `${index} ${theme} ${name}`),
      ),
    )
    expect(failures).toEqual([])
  })
  it('keeps dark text readable on every accent button', () => {
    for (let hue = 0; hue < 360; hue++)
      expect(contrast(accentForHue(hue).night, '#060a07')).toBeGreaterThan(4.5)
  })
})

describe('theme colours', () => {
  it.each(['night', 'day'] as const)('%s text passes AA on every background', (theme) => {
    for (const ink of ['text', 'text-muted', 'lamp-ink', 'danger-ink'])
      for (const back of ['bg', 'surface'])
        expect(contrast(token(theme, ink), token(theme, back)), `${ink} on ${back}`).toBeGreaterThanOrEqual(
          4.5,
        )
  })
})
