import { expect, test, type Browser, type Page } from '@playwright/test'
import sharp from 'sharp'
import './helpers'

/**
 * The graphics chips of phones are stricter than those of computers: the power of a negative number is "not a number"
 * for them, and everything calculated with it turns black. On phones half of the billiard table was black, and nobody
 * could see it on a computer. Here a computer has to be just as strict.
 */
function strictChip() {
  const real = WebGL2RenderingContext.prototype.shaderSource
  const bad = 'uintBitsToFloat(0x7fc00000u)'
  const parts = ['x', 'y', 'z', 'w']
  const added = [
    `float strictPow(float a, float b) { return a < 0.0 ? ${bad} : pow(a, b); }`,
    `float strictSqrt(float a) { return a < 0.0 ? ${bad} : sqrt(a); }`,
    `float strictLog(float a) { return a <= 0.0 ? ${bad} : log(a); }`,
    ...[2, 3, 4].map((n) => {
      const each = (name: string, second = '') =>
        parts
          .slice(0, n)
          .map((k) => `${name}(a.${k}${second && `, ${second}.${k}`})`)
          .join()
      return [
        `vec${n} strictPow(vec${n} a, vec${n} b) { return vec${n}(${each('strictPow', 'b')}); }`,
        `vec${n} strictSqrt(vec${n} a) { return vec${n}(${each('strictSqrt')}); }`,
        `vec${n} strictLog(vec${n} a) { return vec${n}(${each('strictLog')}); }`,
      ].join('\n')
    }),
  ]
  WebGL2RenderingContext.prototype.shaderSource = function (shader, source) {
    const lines = source
      .replace(/\bpow\s*\(/g, 'strictPow(')
      .replace(/\bsqrt\s*\(/g, 'strictSqrt(')
      .replace(/\blog\s*\(/g, 'strictLog(')
      .split('\n')
    const head = lines.findLastIndex((line) => /^\s*(#version|#extension|precision )/.test(line))
    lines.splice(head + 1, 0, ...added)
    document.documentElement.dataset.strict = 'true'
    real.call(this, shader, lines.join('\n'))
  }
}

const PLACES: Array<[chapter: string, ...progress: number[]]> = [
  ['c1', 0, 0.6],
  ['c2', 0.1, 0.35, 0.6, 0.85],
  ['c3', 0.2, 0.5, 0.9],
  ['c4', 0.1, 0.4, 0.7, 0.95],
  ['c5', 0.05, 0.4, 0.8],
  ['c6', 0.05, 0.27, 0.5, 0.72, 0.95],
  ['c7', 0, 0.12, 0.4, 0.6, 0.95],
  ['c8', 0.2, 0.6, 0.95],
  ['c11', 0.2, 0.6, 0.95],
]

async function open(
  browser: Browser,
  size: { width: number; height: number },
  query: string,
  strict: boolean,
) {
  const phone = size.width < 700
  const context = await browser.newContext({ viewport: size, isMobile: phone, hasTouch: phone })
  if (strict) await context.addInitScript(strictChip)
  const page = await context.newPage()
  await page.goto(`/?freeze=1&${query}`)
  await page.waitForSelector('html[data-stage="live"][data-scroll="ready"]', { state: 'attached' })
  if (strict) await expect(page.locator('html')).toHaveAttribute('data-strict', 'true')
  return page
}
async function show(page: Page, chapter: string, progress: number) {
  await page.evaluate(
    ([id, share]) => {
      const box = document.getElementById(id)!.getBoundingClientRect()
      scrollTo({ top: box.top + scrollY + share * (box.height - innerHeight), behavior: 'instant' })
    },
    [chapter, progress] as const,
  )
  await expect
    .poll(() =>
      page.evaluate(() =>
        window.__qcore.scenes().expected.every((id) => window.__qcore.scenes().mounted.includes(id)),
      ),
    )
    .toBe(true)
  await page.waitForTimeout(250)
  return sharp(await page.screenshot({ scale: 'css' }))
    .removeAlpha()
    .raw()
    .toBuffer()
}
/** Share of the picture in which the two are clearly different, in percent. */
const difference = (a: Buffer, b: Buffer) => {
  let count = 0
  for (let i = 0; i < a.length; i += 3)
    if (Math.abs(a[i]! - b[i]!) + Math.abs(a[i + 1]! - b[i + 1]!) + Math.abs(a[i + 2]! - b[i + 2]!) > 12)
      count++
  return (count / (a.length / 3)) * 100
}

for (const [name, size, query] of [
  ['phone, night', { width: 390, height: 844 }, 'quality=low&theme=night'],
  ['phone, day', { width: 390, height: 844 }, 'quality=medium&theme=day'],
  ['computer', { width: 1280, height: 800 }, 'quality=high&theme=night'],
] as const)
  test(`every scene looks the same on a strict graphics chip (${name})`, async ({ browser }) => {
    test.setTimeout(120_000)
    const usual = await open(browser, size, query, false)
    const strict = await open(browser, size, query, true)
    for (const [chapter, ...steps] of PLACES)
      for (const progress of steps) {
        const [a, b] = [await show(usual, chapter, progress), await show(strict, chapter, progress)]
        expect.soft(difference(a, b), `${chapter} at ${progress}`).toBeLessThan(0.1)
      }
    await usual.context().close()
    await strict.context().close()
  })
