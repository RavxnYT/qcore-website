import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { accentForHue, BRAND_ACCENT, contrast } from './color'

const css = readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8')
const token = (name: string) => {
  const value = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1]
  if (!value) throw new Error(`--${name} missing`)
  return value
}

describe('RGB lighting', () => {
  it('keeps accent text readable for all 360 hues', () => {
    const accents = [BRAND_ACCENT, ...Array.from({ length: 360 }, (_, hue) => accentForHue(hue))]
    const failures = accents.flatMap((accent, index) =>
      ['bg', 'surface']
        .filter((name) => contrast(accent, token(name)) < 4.5)
        .map((name) => `${index} ${name}`),
    )
    expect(failures).toEqual([])
  })
  it('keeps dark text readable on every accent button', () => {
    for (let hue = 0; hue < 360; hue++)
      expect(contrast(accentForHue(hue), token('on-accent'))).toBeGreaterThan(4.5)
  })
})

it('every text colour passes AA on every background', () => {
  for (const ink of ['text', 'text-muted', 'lamp-ink', 'danger-ink'])
    for (const back of ['bg', 'surface'])
      expect(contrast(token(ink), token(back)), `${ink} on ${back}`).toBeGreaterThanOrEqual(4.5)
})
