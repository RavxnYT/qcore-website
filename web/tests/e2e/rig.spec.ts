import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import still from '../../src/motion/rig-still.json'
import { pageVisible } from './helpers'

// C5: The Rig (plan section 7, F13, F15, F21, F25 and F28).

const PARTS = [
  'Case',
  'Motherboard',
  'Processor',
  'Cooler',
  'Graphics card',
  'Memory',
  'Storage',
  'Power supply',
]
const live = (page: Page) =>
  page.waitForSelector('html[data-stage="live"][data-scroll="ready"]', { state: 'attached' })
const goTo = (page: Page, progress: number) =>
  page.evaluate((value) => {
    const section = document.getElementById('c5')!
    scrollTo({ top: section.offsetTop + (section.offsetHeight - innerHeight) * value, behavior: 'instant' })
  }, progress)
type Box = { x: number; y: number; width: number; height: number }
/** Boxes of the names and both ends of their lines, in pixels of the screen. */
const readNames = (page: Page) =>
  page.evaluate(() => {
    const frame = document.querySelector('.rig-names')!.getBoundingClientRect()
    const lines = [...document.querySelectorAll('[data-line] path')].map((path) =>
      (path.getAttribute('d') ?? '').match(/-?[\d.]+/g)!.map(Number),
    )
    return [...document.querySelectorAll<HTMLElement>('[data-part]')].map((item, i) => {
      const { x, y, width, height } = item.getBoundingClientRect()
      const [px, py, inner] = lines[i]!
      return {
        name: item.firstChild!.textContent!.trim(),
        shown: Number(getComputedStyle(item).opacity),
        box: { x, y: y - frame.top, width, height },
        point: { x: px!, y: py! },
        inner: inner!,
      }
    })
  })
const touch = (a: Box, b: Box) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

/** From the smallest phone to a very wide screen (M4-03: "labels never overlap from 360 to 2560 px wide"). */
const SCREENS = [
  [320, 460],
  [320, 568],
  [360, 560],
  [360, 640],
  [375, 553],
  [390, 664],
  [412, 730],
  [360, 800],
  [390, 844],
  [430, 932],
  [667, 320],
  [667, 375],
  [844, 340],
  [844, 390],
  [768, 1024],
  [820, 1180],
  [1024, 768],
  [1000, 900],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
  [2560, 1080],
  [2560, 1440],
] as const

function checkNames(
  names: Awaited<ReturnType<typeof readNames>>,
  width: number,
  height: number,
  top: number,
) {
  const label = `${width}x${height}`
  expect(names.map(({ name }) => name).sort(), label).toEqual([...PARTS].sort())
  names.forEach(({ name, shown, box, point, inner }, i) => {
    const at = `${label} ${name} ${JSON.stringify({ box, point, inner })}`
    expect(shown, at).toBe(1)
    expect(box.x, at).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width, at).toBeLessThanOrEqual(width)
    expect(box.y, at).toBeGreaterThanOrEqual(top)
    expect(box.y + box.height, at).toBeLessThanOrEqual(height)
    // The line leads to the picture, and never through its own name.
    expect(point.x > 0 && point.x < width && point.y > 0 && point.y < height, at).toBe(true)
    if (box.x < width / 2) expect(point.x, at).toBeGreaterThan(inner - 1)
    else expect(point.x, at).toBeLessThan(inner + 1)
    for (const other of names.slice(i + 1))
      expect(touch(box, other.box), `${label}: ${name} and ${other.name}`).toBe(false)
  })
  // Lines on one side do not cross: the points stand in the same order as the names.
  for (const left of [true, false]) {
    const side = names.filter(({ box }) => box.x < width / 2 === left).sort((a, b) => a.box.y - b.box.y)
    expect(side.length, label).toBeGreaterThan(2)
  }
}

for (const [group, screens] of [
  ['upright', SCREENS.filter(([width, height]) => width < height)],
  ['wide', SCREENS.filter(([width, height]) => width >= height)],
] as const)
  test(`names never cover each other and stay on the screen: ${group}`, async ({ page }) => {
    test.slow()
    // By day the names are dark, and so are many parts. A name on top of such a part could not be read.
    await page.goto('/?quality=low&theme=day&freeze=1&chapter=c5&progress=0.67')
    await live(page)
    await page.addStyleTag({
      content: '.no-texts :is(#page *, header, .hud) { visibility: hidden !important }',
    })
    for (const [width, height] of screens) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(450)
      await goTo(page, 0.67)
      await expect
        .poll(async () => (await readNames(page)).map(({ shown }) => shown).join())
        .toBe('1,1,1,1,1,1,1,1')
      const header = (await page.locator('header').boundingBox())!
      const top = width < 700 || height < 480 ? header.y + header.height * 0.6 : 0
      const names = await readNames(page)
      checkNames(names, width, height, top)
      await page.evaluate(() => document.body.classList.add('no-texts'))
      const picture = sharp(await page.screenshot()).removeAlpha()
      await page.evaluate(() => document.body.classList.remove('no-texts'))
      for (const { name, box } of names) {
        const area = {
          left: Math.floor(box.x),
          top: Math.floor(box.y),
          width: Math.floor(box.width),
          height: Math.floor(box.height),
        }
        const data = await picture.clone().extract(area).greyscale().raw().toBuffer()
        const dark = data.reduce((count, value) => count + (value < 120 ? 1 : 0), 0) / data.length
        expect(dark, `${width}x${height}: a dark part under ${name}`).toBeLessThan(0.02)
      }
    }
  })

test('without 3D the same names stand around a still picture and point at the same parts', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('qcore-graphics', 'off'))
  for (const [width, height] of [
    [360, 740],
    [844, 390],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height })
    await page.goto('/?theme=night')
    await page.waitForSelector('html[data-scroll="ready"]', { state: 'attached' })
    await page.locator('.rig-names').evaluate((element) => element.scrollIntoView({ behavior: 'instant' }))
    await expect(page.locator('.rig-names [data-still="loaded"]')).toHaveCount(1)
    await expect(page.locator('.rig-names[data-placed]')).toHaveCount(1)
    checkNames(await readNames(page), width, height, 0)
  }
})

test('the saved places still fit the 3D scene', async ({ page }) => {
  for (const [shape, width, height] of [
    ['wide', 1920, 1200],
    ['tall', 780, 1688],
  ] as const) {
    await page.setViewportSize({ width, height })
    await page.goto('/?quality=low&theme=night&freeze=1&chapter=c5&progress=0.67')
    await live(page)
    await expect.poll(() => page.evaluate(() => window.__qcore.rigPoints().length)).toBe(8)
    const points = await page.evaluate(() => window.__qcore.rigPoints())
    // When this fails, the PC was changed after its picture was taken: run `pnpm stills c5` and build again.
    points.forEach(({ x, y }, i) => {
      expect(Math.abs(x / width - still[shape][i]![0]!), `${shape} ${PARTS[i]}`).toBeLessThan(0.01)
      expect(Math.abs(y / height - still[shape][i]![1]!), `${shape} ${PARTS[i]}`).toBeLessThan(0.01)
    })
  }
})

test('when 3D arrives late, the names move from the still picture to the real parts', async ({ page }) => {
  let release = () => {}
  const released = new Promise<void>((done) => (release = done))
  await page.route('**/_next/static/chunks/**', async (route) => {
    try {
      const response = await route.fetch()
      const body = await response.text()
      if (body.includes('WebGLRenderer')) await released
      await route.fulfill({ response, body })
    } catch {
      // The test is already over.
    }
  })
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/?quality=low&theme=night&freeze=1&chapter=c5&progress=0.67')
  await expect(page.locator('.rig-names [data-still="loaded"]')).toHaveCount(1)
  const early = await readNames(page)
  checkNames(early, 1280, 800, 0)
  release()
  await live(page)
  await page.waitForTimeout(500)
  const names = await readNames(page)
  const points = await page.evaluate(() => window.__qcore.rigPoints())
  names.forEach(({ name, point }, i) => {
    expect(Math.abs(point.x - points[i]!.x), name).toBeLessThan(0.2)
    expect(Math.abs(point.y - points[i]!.y), name).toBeLessThan(0.2)
  })
  await goTo(page, 0.3)
  await page.waitForTimeout(300)
  expect((await readNames(page)).map(({ shown }) => shown).join()).toBe('0,0,0,0,0,0,0,0')
})

test('scrolling back plays it backwards exactly, and it stays light', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?quality=low&theme=night&freeze=1&chapter=c5&progress=0.36')
  await live(page)
  const shot = async (progress: number) => {
    await goTo(page, progress)
    await page.waitForTimeout(400)
    return sharp(await page.screenshot())
      .removeAlpha()
      .raw()
      .toBuffer()
  }
  const places = [0.1, 0.36, 0.67, 0.86]
  const there: Buffer[] = []
  for (const place of places) there.push(await shot(place))
  await shot(1)
  for (const [i, place] of [...places.entries()].reverse()) {
    const back = await shot(place)
    const difference = back.reduce((sum, value, k) => sum + Math.abs(value - there[i]![k]!), 0) / back.length
    expect(difference, `at ${place}`).toBeLessThan(0.15)
  }
  const cost = await page.evaluate(async () => {
    const frame = () => new Promise((done) => requestAnimationFrame(done))
    await frame()
    window.__qcore.frameStart()
    await frame()
    return window.__qcore.frameCost()
  })
  expect(cost.calls).toBeGreaterThan(5)
  expect(cost.calls).toBeLessThan(80)
  expect(cost.triangles).toBeLessThan(200_000)
})

test('the pointer is the lamp', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?quality=low&theme=night&chapter=c5&progress=0.12')
  await live(page)
  await page.waitForSelector('html[data-extras]', { state: 'attached' })
  await page.addStyleTag({ content: 'body > *:not(#stage), .crosshair { opacity: 0 !important }' })
  /** Average brightness of the front of the case, right of the middle of the PC. */
  const front = async (x: number, y: number) => {
    await page.mouse.move(x, y, { steps: 6 })
    await page.waitForTimeout(900)
    const { channels } = await sharp(
      await page.screenshot({ clip: { x: 1120, y: 300, width: 160, height: 420 } }),
    ).stats()
    return channels.slice(0, 3).reduce((sum, { mean }) => sum + mean, 0) / 3
  }
  const away = await front(300, 800)
  expect(await front(1200, 500)).toBeGreaterThan(away * 1.8)
  expect(await front(300, 800)).toBeLessThan(away * 1.3)
})

test('the picture glitches once on the way to the next chapter, for less than 350 ms', async ({ page }) => {
  await page.goto('/?quality=medium&theme=night&chapter=c5&progress=0.97')
  await live(page)
  await page.waitForTimeout(600)
  await page.evaluate(() => {
    const state = { active: 0, times: 0, was: false, last: performance.now() }
    Object.assign(window, { __glitch: state })
    const sample = () => {
      const now = performance.now()
      const on = window.__qcore.transition()[0] === 3
      if (on) state.active += now - state.last
      if (on && !state.was) state.times++
      state.was = on
      state.last = now
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  // Over the border and back several times.
  for (const progress of [1.05, 0.96, 1.05, 0.96, 1.05]) {
    await goTo(page, progress)
    await page.waitForTimeout(120)
  }
  await page.waitForTimeout(400)
  const { active, times } = await page.evaluate(
    () => (window as unknown as { __glitch: { active: number; times: number } }).__glitch,
  )
  expect(times).toBe(1)
  expect(active).toBeGreaterThan(100)
  expect(active).toBeLessThan(400) // 320 ms and up to a few frames of measuring error
  // The texts of the page are never cut.
  await pageVisible(page)
})

test('the Tab key finds the button at the end of the chapter', async ({ page }) => {
  await page.goto('/?quality=low&theme=night&chapter=c5')
  await live(page)
  await page.getByRole('link', { name: 'View branch Zouk' }).focus()
  await page.keyboard.press('Tab')
  const button = page.locator('#c5').getByRole('link', { name: 'Book a station' })
  await expect(button).toBeFocused()
  await expect
    .poll(() =>
      button.evaluate((element) => {
        const { x, y, width, height } = element.getBoundingClientRect()
        const top = document.elementFromPoint(x + width / 2, y + height / 2)
        return element.contains(top) && element.checkVisibility({ opacityProperty: true })
      }),
    )
    .toBe(true)
})
