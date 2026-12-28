import { expect, test, type Page } from '@playwright/test'
import './helpers'

// Smooth scrolling and light drawing. These tests do not depend on how fast the computer is.

const live = (page: Page) =>
  page.waitForSelector('html[data-stage="live"][data-scroll="ready"]', { state: 'attached' })
/** Writes down time and scroll position of every frame. */
const record = (page: Page) =>
  page.evaluate(() => {
    const frames: Array<[number, number]> = []
    Object.assign(window, { __frames: frames })
    const step = (now: number) => {
      frames.push([now, scrollY])
      requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  })
const recorded = (page: Page) =>
  page.evaluate(() => (window as unknown as { __frames: Array<[number, number]> }).__frames)
/** Top speed over a tenth of a second, in screens per second. */
const topSpeed = (frames: Array<[number, number]>, screen: number) => {
  let top = 0
  let from = 0
  frames.forEach(([time, y], i) => {
    while (time - frames[from + 1]![0] >= 100 && from + 1 < i) from++
    const [start, before] = frames[from]!
    if (time - start >= 100) top = Math.max(top, Math.abs(y - before) / ((time - start) / 1000) / screen)
  })
  return top
}

for (const [name, spin] of [
  ['a wheel that is spun hard', { count: 60, delta: 120, pause: 8 }],
  ['a wheel with huge steps', { count: 10, delta: 1200, pause: 20 }],
  ['a trackpad swipe', { count: 90, delta: 60, pause: 10 }],
] as const)
  test(`the page never races: ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/?quality=low&theme=night')
    await live(page)
    await page.waitForTimeout(500)
    await page.mouse.move(640, 400)
    await record(page)
    for (let i = 0; i < spin.count; i++) {
      void page.mouse.wheel(0, spin.delta)
      await page.waitForTimeout(spin.pause)
    }
    const during = await page.evaluate(() => scrollY)
    await page.waitForTimeout(1500)
    const frames = await recorded(page)
    expect(during).toBeGreaterThan(200)
    expect(topSpeed(frames, 800)).toBeLessThan(2.1)
    // It stops soon after the hand: less than half a screen.
    expect(frames.at(-1)![1] - during).toBeLessThan(400)
  })

test('single wheel steps count fully and end without a jerk', async ({ page }) => {
  await page.goto('/?quality=low&theme=night')
  await live(page)
  await page.waitForTimeout(500)
  await page.mouse.move(640, 400)
  for (let i = 0; i < 5; i++) {
    await page.mouse.wheel(0, 100)
    await page.waitForTimeout(300)
  }
  await page.waitForTimeout(900)
  expect(await page.evaluate(() => scrollY)).toBeCloseTo(500, -1)
})

test('a link far down changes with a wipe and does not race through the page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?quality=low&theme=night')
  await live(page)
  await page.waitForTimeout(500)
  await record(page)
  await page
    .getByRole('navigation', { name: 'Sections of this page' })
    .getByRole('link', { name: 'Exit' })
    .click()
  await expect(page).toHaveURL(/#c11$/)
  await expect
    .poll(() => page.evaluate(() => document.getElementById('c11')!.getBoundingClientRect().top))
    .toBeLessThan(5)
  const places = new Set((await recorded(page)).map(([, y]) => Math.round(y)))
  // Start, end, and nothing in between.
  expect(places.size).toBeLessThanOrEqual(3)
  await expect(page.locator('#c11')).toBeFocused()
  await expect
    .poll(() => page.evaluate(() => getComputedStyle(document.getElementById('page')!).clipPath))
    .toBe('none')
})

test('only colours are copied, and only once per frame inside the lounge', async ({ page }) => {
  await page.addInitScript(() => {
    const copies: number[] = []
    Object.assign(window, { __copies: copies })
    const { blitFramebuffer } = WebGL2RenderingContext.prototype
    WebGL2RenderingContext.prototype.blitFramebuffer = function (...values) {
      copies.push(values[8])
      return blitFramebuffer.apply(this, values)
    }
  })
  await page.goto('/?quality=medium&theme=night&chapter=c2&progress=0.32')
  await live(page)
  await page.waitForTimeout(1500)
  const { copies, colour } = await page.evaluate(async () => {
    const list = (window as unknown as { __copies: number[] }).__copies
    const frame = () => new Promise((done) => requestAnimationFrame(done))
    dispatchEvent(new PointerEvent('pointermove', { clientX: 300, clientY: 300 }))
    await frame()
    list.length = 0
    await frame()
    return { copies: [...list], colour: WebGL2RenderingContext.COLOR_BUFFER_BIT }
  })
  expect(copies).toEqual([colour])
})

test('the next scenes are loaded while resting and stay on computers', async ({ page }) => {
  await page.goto('/?quality=medium&theme=night')
  await live(page)
  const scenes = () => page.evaluate(() => window.__qcore.scenes().mounted.join())
  await expect.poll(scenes, { timeout: 20_000 }).toBe('c1,c11,c2,c3,c4,c5,c6,c7,c8')
  await page.evaluate(() => document.getElementById('c9')!.scrollIntoView({ behavior: 'instant' }))
  await page.waitForTimeout(600)
  expect(await scenes()).toBe('c1,c11,c2,c3,c4,c5,c6,c7,c8')
  // Another page needs none of them.
  await page.getByRole('link', { name: 'Book', exact: true }).first().click()
  await expect(page).toHaveURL('/book')
  await expect.poll(scenes).toBe('')
})
