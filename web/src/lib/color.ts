/** Small OKLCH helpers for the RGB lighting control (plan 4.2). */

const encode = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)
const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)

function oklchToLinear(l: number, c: number, h: number) {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ]
}

/** Keeps lightness and hue, and lowers the strength until the colour fits a normal screen. */
export function oklchToHex(l: number, c: number, h: number) {
  const fits = (chroma: number) => oklchToLinear(l, chroma, h).every((v) => v >= -0.0001 && v <= 1.0001)
  let low = 0
  let high = c
  if (fits(c)) low = c
  for (let i = 0; i < 20 && low < c; i++) {
    const middle = (low + high) / 2
    if (fits(middle)) low = middle
    else high = middle
  }
  const hex = oklchToLinear(l, low, h).map((v) =>
    Math.round(encode(Math.min(1, Math.max(0, v))) * 255)
      .toString(16)
      .padStart(2, '0'),
  )
  return `#${hex.join('')}`
}

const luminance = (hex: string) => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => decode(parseInt(hex.slice(i, i + 2), 16) / 255))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(a: string, b: string) {
  const [light = 0, dark = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

export type Accent = { night: string; day: string }
export const BRAND_ACCENT: Accent = { night: '#38fc38', day: '#0a6e12' }

/** night is used for light and for text on dark; day is text on a light background. */
export const accentForHue = (hue: number): Accent => ({
  night: oklchToHex(0.82, 0.27, hue),
  day: oklchToHex(0.44, 0.2, hue),
})
