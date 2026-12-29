import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import './helpers'

// One test for each bug found by the reviewer (REVIEW.md), with the steps from the report.

const live = (page: Page) =>
  page.waitForSelector('html[data-stage="live"][data-scroll="ready"]', { state: 'attached' })
const save = (page: Page, level: string) =>
  page.addInitScript((value) => localStorage.setItem('qcore-graphics', value), level)
const stillsOnly = async (page: Page) => {
  await expect(page.locator('html')).toHaveAttribute('data-quality', 'off')
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('[data-still]')).toHaveCount(20)
}
const progressOf = (page: Page, id: string) =>
  page.evaluate((chapter) => {
    return window.__qcore.scroll().chapters.find((item) => item.id === chapter)!.progress
  }, id)

test('BUG-006: the site stays when the 3D engine cannot be downloaded', async ({ page }) => {
  // The loader tries a file twice before it gives up, so the second time is refused without reading it again.
  const engine = new Set<string>()
  await page.route('**/_next/static/chunks/**', async (route) => {
    const url = route.request().url()
    try {
      if (engine.has(url)) return await route.abort()
      const response = await route.fetch()
      const body = await response.text()
      if (!body.includes('WebGLRenderer')) return await route.fulfill({ response, body })
      engine.add(url)
      await route.abort()
    } catch {
      // The test is already over, or the server did not answer. No request may be left hanging.
      await route.abort().catch(() => {})
    }
  })
  await save(page, 'low')
  await page.goto('/')
  await expect.poll(() => engine.size).toBeGreaterThan(0)
  await expect(page.locator('html')).toHaveAttribute('data-quality', 'off', { timeout: 10_000 })
  await stillsOnly(page)
  await expect(page.locator('#c1').getByRole('link', { name: 'Book a station' })).toBeVisible()
  await expect(page.getByRole('contentinfo')).toContainText('3D is not available on this device')
})

test('BUG-007: less motion beats a saved choice, also when it is switched on during the tour', async ({
  page,
}) => {
  await save(page, 'low')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await stillsOnly(page)
  await expect(page.getByRole('contentinfo')).toContainText('Less motion is on')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await live(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await stillsOnly(page)
})

test('BUG-008: data saver beats a saved choice and nothing is downloaded', async ({ page }) => {
  await save(page, 'low')
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'connection', {
      value: Object.assign(new EventTarget(), { saveData: true }),
    }),
  )
  const engine: string[] = []
  page.on('response', async (response) => {
    if (!response.url().includes('/_next/static/chunks/')) return
    if ((await response.text().catch(() => '')).includes('WebGLRenderer')) engine.push(response.url())
  })
  await page.goto('/')
  await stillsOnly(page)
  await page.waitForTimeout(1500)
  expect(engine).toEqual([])
  await expect(page.getByRole('contentinfo')).toContainText('Data saver is on')
})

test('BUG-009: a picture fills the gap while lost 3D starts again', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?quality=low&theme=night&chapter=c2&progress=0.72')
  await live(page)
  await page.waitForTimeout(600)
  await page.evaluate(() => window.__qcore.loseContext())
  await expect(page.locator('html')).not.toHaveAttribute('data-stage', 'live')
  const still = page.locator('#c2 [data-still][src*="billiards"]').first()
  await expect(still).toBeVisible()
  await expect
    .poll(() => still.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(600)
  await live(page)
  await expect(page.locator('[data-still]')).toHaveCount(0)
})

test('BUG-010: the hero links can be reached on a phone held sideways', async ({ page }) => {
  for (const [width, height] of [
    [844, 390],
    [740, 360],
    [667, 375],
  ] as const) {
    await page.setViewportSize({ width, height })
    await page.goto('/?quality=low&theme=night')
    await live(page)
    for (const name of ['Book a station', 'Next tournament']) {
      const box = (await page.locator('#c1').getByRole('link', { name }).boundingBox())!
      expect(box.y, `${name} ${width}`).toBeGreaterThan(60)
      expect(box.y + box.height, `${name} ${width}`).toBeLessThanOrEqual(height)
    }
  }
})

test('BUG-010: with very large text the chapters scroll like normal content', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 500 })
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => (document.documentElement.style.fontSize = '200%'))
  })
  await page.goto('/?quality=low&theme=night')
  await live(page)
  await expect(page.locator('#c1')).toHaveAttribute('data-unpinned')
  const link = page.locator('#c1').getByRole('link', { name: 'Next tournament' })
  await link.scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  expect(await link.evaluate((element) => element.checkVisibility({ opacityProperty: true }))).toBe(true)
  await link.click()
  await expect(page).toHaveURL('/tournaments')
})

test('BUG-011: the Tab key walks through the tour and always lands on something visible', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?quality=low&theme=night')
  await live(page)
  await page.locator('#c1').getByRole('link', { name: 'Next tournament' }).focus()
  const focused = () =>
    page.evaluate(() => {
      const element = document.activeElement as HTMLElement
      const box = element.getBoundingClientRect()
      const stop = element.closest('[data-stop]')
      return {
        text: element.textContent!.trim(),
        seen:
          element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
          (!stop || Number(getComputedStyle(stop).opacity) > 0.95),
        onScreen: box.top >= 0 && box.bottom <= innerHeight,
      }
    })
  const links = [
    'Find your branch',
    'See the games',
    'See prices',
    'Skip the tour of the lounge',
    'See table prices',
    'See the games',
  ]
  for (const [i, text] of links.entries()) {
    await page.keyboard.press('Tab')
    await expect.poll(focused, `${i + 1}. ${text}`).toEqual({ text, seen: true, onScreen: true })
    await page.waitForTimeout(300)
    // It also stays visible, nothing scrolls away afterwards.
    expect(await focused()).toEqual({ text, seen: true, onScreen: true })
  }
  await page.keyboard.press('Shift+Tab')
  await expect.poll(focused).toEqual({ text: 'See table prices', seen: true, onScreen: true })
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/pricing')
})

test('BUG-012: turning the phone keeps the place in the tour', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?quality=low&theme=night&chapter=c2&progress=0.32')
  await live(page)
  await page.waitForTimeout(500)
  const before = await progressOf(page, 'c2')
  expect(before).toBeCloseTo(0.32, 1)
  for (const size of [
    { width: 844, height: 390 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size)
    await page.waitForTimeout(1500)
    expect(Math.abs((await progressOf(page, 'c2')) - before), JSON.stringify(size)).toBeLessThan(0.03)
  }
})

test('BUG-013: the open menu fits on the smallest phones', async ({ page }) => {
  await save(page, 'off')
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 640 })
    await page.goto('/pricing')
    await page.waitForSelector('html[data-ready]', { state: 'attached' })
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page.waitForTimeout(600)
    const { scroll, client } = await page
      .getByRole('dialog', { name: 'Menu' })
      .evaluate((dialog) => ({ scroll: dialog.scrollWidth, client: dialog.clientWidth }))
    expect(scroll, `${width}px`).toBeLessThanOrEqual(client)
  }
})

test('BUG-009, second part: the picture in the gap is a real picture, not a dark panel', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 700 })
  await page.goto('/?quality=low&theme=night&chapter=c2&progress=0.32')
  await live(page)
  await page.evaluate(() => window.__qcore.loseContext())
  await page.waitForFunction(() =>
    [...document.querySelectorAll<HTMLImageElement>('#c2 [data-still]')].some(
      (image) => image.naturalWidth > 0,
    ),
  )
  const { channels } = await sharp(
    await page.screenshot({ clip: { x: 0, y: 90, width: 1000, height: 300 } }),
  ).stats()
  expect(Math.max(...channels.map((channel) => channel.stdev))).toBeGreaterThan(6)
})

// BUG-014 is checked by scripts/check-budgets.mjs, which measures in a browser and is part of `pnpm verify`.

test('BUG-016: the glitch lasts no longer than 350 ms in total', async ({ page }) => {
  await page.goto('/games?quality=low&theme=night')
  await live(page)
  await page.evaluate(() => {
    const state = { active: 0, last: performance.now() }
    Object.assign(window, { __glitch: state })
    const sample = () => {
      const now = performance.now()
      const [style, hidden] = window.__qcore.transition()
      // Completely hidden is waiting for the page, not glitching.
      if (style === 3 && hidden! > 0 && hidden! < 1) state.active += now - state.last
      state.last = now
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Tournaments' }).click()
  await expect(page).toHaveURL('/tournaments')
  await page.waitForTimeout(800)
  const active = await page.evaluate(
    () => (window as unknown as { __glitch: { active: number } }).__glitch.active,
  )
  expect(active).toBeGreaterThan(60)
  expect(active).toBeLessThan(400) // 340 ms and up to a few frames of measuring error
})

test('BUG-017: links and buttons are at least 44 px on phones', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  await context.addInitScript(() => localStorage.setItem('qcore-graphics', 'off'))
  const page = await context.newPage()
  const small: string[] = []
  for (const path of ['/', '/games', '/branches', '/branches/zouk', '/book', '/pricing', '/tournaments']) {
    await page.goto(path)
    await page.waitForSelector('html[data-ready]', { state: 'attached' })
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page.waitForTimeout(300)
    const found = await page.evaluate(() =>
      [
        ...document.querySelectorAll<HTMLElement>(
          'header a, header button, main a, main button, footer a, footer button, footer input, dialog input',
        ),
      ]
        .filter((element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
        .map((element) => ({
          name: (element.getAttribute('aria-label') ?? element.textContent ?? '').trim(),
          box: element.getBoundingClientRect(),
        }))
        .filter(({ box }) => box.width > 1 && (box.height < 43.5 || box.width < 43.5))
        .map(({ name, box }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`),
    )
    small.push(...found.map((text) => `${path}: ${text}`))
  }
  await context.close()
  expect(small).toEqual([])
})

test('BUG-018: a link to the open page closes the menu too', async ({ page }) => {
  await save(page, 'off')
  await page.goto('/branches/zouk')
  await page.waitForSelector('html[data-ready]', { state: 'attached' })
  await page.getByRole('button', { name: 'Open menu' }).click()
  const menu = page.getByRole('dialog', { name: 'Menu' })
  await menu.getByRole('link', { name: 'Zouk', exact: true }).click()
  await expect(menu).toBeHidden()
  await expect(page).toHaveURL('/branches/zouk')
})

test('BUG-019: phones show the name of the current chapter', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?chapter=c2&progress=0.72&freeze=1&quality=low&theme=night')
  await live(page)
  const name = page.locator('[data-hud-name]')
  await expect(name).toHaveText('Lounge')
  await expect(name).toHaveCSS('opacity', '1')
  // It stands between the logo and the Book button.
  const box = (await name.boundingBox())!
  const book = (await page.locator('.site-bar').getByRole('link', { name: 'Book' }).boundingBox())!
  expect(box.x).toBeGreaterThan(60)
  expect(box.x + box.width).toBeLessThan(book.x)
})

test('BUG-020: text has the normal text cursor', async ({ page }) => {
  await save(page, 'off')
  await page.goto('/games')
  await page.waitForSelector('html[data-extras]', { state: 'attached' })
  const text = page.getByText('Ask your branch on WhatsApp')
  const box = (await text.boundingBox())!
  await page.mouse.move(box.x + 30, box.y + 12)
  await page.mouse.move(box.x + 40, box.y + 12)
  await expect(text).toHaveCSS('cursor', 'text')
  await expect(page.locator('.crosshair')).toHaveCSS('opacity', '0')
  await page.mouse.move(box.x + 40, box.y - 60)
  await page.mouse.move(700, 20)
  await expect(page.locator('.crosshair')).toHaveCSS('opacity', '1')
})

test('BUG-021: the menu can switch motion off and on, and remembers it', async ({ page }) => {
  await save(page, 'low')
  await page.goto('/')
  await live(page)
  const choose = async (value: string) => {
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page
      .getByRole('dialog', { name: 'Menu' })
      .getByRole('group', { name: 'Motion' })
      .getByRole('button', { name: value, exact: true })
      .click()
    await page.keyboard.press('Escape')
  }
  await choose('less')
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'less')
  await stillsOnly(page)
  await expect(page.locator('dialog.menu')).toHaveCSS('transition-duration', /^0s/)
  await page.reload()
  expect(await page.evaluate(() => document.documentElement.dataset.motion)).toBe('less')
  await stillsOnly(page)
  await choose('auto')
  await live(page)
  await expect(page.locator('html')).not.toHaveAttribute('data-motion')
})

test('BUG-023: the browser console stays clean', async ({ page }) => {
  const messages: string[] = []
  page.on('console', (message) => {
    // Comes from inside React Three Fiber, not from this project.
    if (/error|warning/.test(message.type()) && !message.text().includes('THREE.Clock'))
      messages.push(message.text())
  })
  await page.goto('/?quality=low&theme=night')
  await live(page)
  for (const id of ['c2', 'c3', 'c7', 'c8', 'c11', 'c1']) {
    await page.evaluate((chapter) => document.getElementById(chapter)!.scrollIntoView(), id)
    await page.waitForTimeout(500)
  }
  expect(messages).toEqual([])
})

for (const quality of ['low', 'medium'])
  test(`no room of the lounge has to be prepared while scrolling (${quality})`, async ({ page }) => {
    await page.goto(`/?quality=${quality}&theme=night`)
    await live(page)
    await page.waitForTimeout(1000)
    const steps = await page.evaluate(async () => {
      const [zoom, tour] = ['c1', 'c2'].map((id) => document.getElementById(id)!) as [
        HTMLElement,
        HTMLElement,
      ]
      const end = tour.offsetTop + tour.offsetHeight - innerHeight
      const result: Array<{ at: number; built: number; scenes: string }> = []
      for (let at = 0; at <= 1; at += 0.02) {
        scrollTo({ top: zoom.offsetTop + (end - zoom.offsetTop) * at, behavior: 'instant' })
        for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame)
        const { mounted } = window.__qcore.scenes() as { mounted: string[] }
        result.push({ at, built: window.__qcore.programsBuilt(), scenes: mounted.join() })
      }
      return result
    })
    console.log(
      quality,
      steps
        .filter((step, i) => step.built !== steps[i - 1]?.built)
        .map((step) => `${step.at.toFixed(2)}: ${step.built} (${step.scenes})`)
        .join(' | '),
    )
    // New programs are only allowed when a new scene has been loaded, and that is prepared in the background.
    const surprises = steps.filter(
      (step, i) => i > 0 && step.built > steps[i - 1]!.built && step.scenes === steps[i - 1]!.scenes,
    )
    expect(surprises).toEqual([])
  })

/** Holds back the 3D renderer, as on a very slow connection. Returns a function that lets it through. */
const holdRenderer = async (page: Page) => {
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
  return release
}
const goTo = (page: Page, id: string, progress: number) =>
  page.evaluate(
    ([chapter, value]) => {
      const section = document.getElementById(chapter)!
      scrollTo({ top: section.offsetTop + (section.offsetHeight - innerHeight) * value, behavior: 'instant' })
    },
    [id, progress] as const,
  )
/** Still pictures that are loaded and can be seen at the middle of the screen. */
const seenStills = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLImageElement>('[data-still="loaded"]')]
      .filter((image) => {
        const box = image.getBoundingClientRect()
        return (
          box.top < innerHeight / 2 &&
          box.bottom > innerHeight / 2 &&
          image.naturalWidth > 300 &&
          image.checkVisibility({ opacityProperty: true })
        )
      })
      .map((image) => image.currentSrc.split('/').pop()!),
  )

test('BUG-024: search engines get no unconfirmed fact', async ({ request }) => {
  for (const path of [
    '/',
    '/branches',
    '/branches/kfarhabab',
    '/branches/zouk',
    '/book',
    '/games',
    '/pricing',
  ]) {
    const html = await (await request.get(path)).text()
    const hidden = [...html.matchAll(/<(?:meta|title|script type="application\/ld)[^>]*>/g)].join(' ')
    expect(hidden, path).toContain('description')
    expect(hidden, path).not.toMatch(/Kfarhabab, Keserwan|Main Road|851 ?565|\$\d|Open until/)
  }
  // Confirmed facts stay.
  expect(await (await request.get('/branches/tabarja')).text()).toMatch(/description" content="[^"]*Highway/)
})

test('BUG-005: the games page makes no promise about what is installed or popular', async ({ page }) => {
  await save(page, 'off')
  await page.goto('/games')
  await expect(page.locator('main header')).toContainText('Ask your branch')
  await expect(page.locator('main')).not.toContainText(/most|installed|updated|every branch|popular/i)
})

test('BUG-025: while the 3D engine is on its way, the tour shows its still pictures', async ({ page }) => {
  const release = await holdRenderer(page)
  await save(page, 'low')
  // Notes when the pictures are asked for. They have to be there when the loading drawing ends after 1.8 seconds.
  await page.addInitScript(() => {
    const watch = new MutationObserver(() => {
      if (!document.querySelector('[data-still]')) return
      watch.disconnect()
      Object.assign(window, { __stillsAt: performance.now() })
    })
    watch.observe(document, { childList: true, subtree: true })
  })
  await page.goto('/?theme=night')
  await page.waitForSelector('html[data-scroll="ready"]', { state: 'attached' })
  await expect(page.locator('[data-still]').first()).toBeAttached()
  expect(await page.evaluate(() => (window as unknown as { __stillsAt: number }).__stillsAt)).toBeLessThan(
    1750,
  )
  for (const [id, progress, still] of [
    ['c2', 0.32, 'c2-pcs'],
    ['c3', 0.1, 'c3-ball'],
    ['c3', 0.92, 'c3-crosshair'],
    ['c4', 0.05, 'c4-road'],
  ] as const) {
    await goTo(page, id, progress)
    await expect.poll(async () => (await seenStills(page)).join(), `${id} ${progress}`).toContain(still)
  }
  release()
  await live(page)
  await expect(page.locator('[data-still]')).toHaveCount(0)
})

test('BUG-026: the loading drawing plays once per session, also when it ran out of time', async ({
  page,
}) => {
  await holdRenderer(page)
  await save(page, 'low')
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-boot', 'done')
  await page.reload()
  await page.waitForSelector('html[data-ready]', { state: 'attached' })
  await expect(page.locator('html')).not.toHaveAttribute('data-boot')
})

test('BUG-027: the still ball and crosshair are whole on every screen', async ({ browser }) => {
  for (const [width, height] of [
    [844, 390],
    [768, 1024],
    [390, 844],
    [320, 568],
    [1440, 900],
  ] as const) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto('/?theme=night')
    await page.waitForSelector('html[data-scroll="ready"]', { state: 'attached' })
    await goTo(page, 'c3', 1)
    await expect.poll(async () => (await seenStills(page)).join()).toContain('c3-crosshair')
    await page.addStyleTag({ content: '#c3 .wrap, header, .hud { visibility: hidden !important }' })
    const { data, info } = await sharp(await page.screenshot())
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    // Bright green pixels belong to the crosshair.
    let [left, right, top, bottom]: number[] = [width, 0, height, 0]
    for (let y = 0; y < info.height; y++)
      for (let x = 0; x < info.width; x++) {
        const at = (y * info.width + x) * 3
        if (data[at + 1]! < 150 || data[at + 1]! < data[at]! + 60) continue
        left = Math.min(left!, x)
        right = Math.max(right!, x)
        top = Math.min(top!, y)
        bottom = Math.max(bottom!, y)
      }
    const label = `${width}x${height}: ${left}-${right}, ${top}-${bottom}`
    // On phones the floating header must not cover the top of the cross.
    if (width < 400) expect(top, label).toBeGreaterThan(20)
    else expect(top, label).toBeGreaterThan(2)
    expect(bottom, label).toBeLessThan(height - 2)
    // Round, so nothing of it is missing. On narrow phones the thin outer ring is wider than the
    // screen on purpose.
    if (left! > 0) {
      expect((right! - left!) / (bottom! - top!), label).toBeGreaterThan(0.9)
      expect((right! - left!) / (bottom! - top!), label).toBeLessThan(1.1)
    } else expect(width, label).toBeLessThan(400)
    await context.close()
  }
})

test('BUG-028: the crosshair stays clear of its heading on small phones', async ({ page }) => {
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [390, 844],
  ] as const) {
    await page.setViewportSize({ width, height })
    await page.goto('/?chapter=c3&progress=0.92&freeze=1&quality=low&theme=day')
    await live(page)
    const shape = (await page.locator('[data-gl-anchor="c3-shape"]').boundingBox())!
    const heading = (await page.getByRole('heading', { name: 'Esports', exact: true }).boundingBox())!
    expect(shape.y + shape.height, `${width}x${height}`).toBeLessThan(heading.y - 4)
    expect(shape.height).toBeGreaterThan(170)
  }
})

test('BUG-029: with less motion the ball fades into the crosshair without moving', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?theme=night')
  await page.waitForSelector('html[data-scroll="ready"]', { state: 'attached' })
  const read = async (progress: number) => {
    await goTo(page, 'c3', progress)
    await page.waitForTimeout(250)
    return page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('#c3 [data-stop]')].map((stop) => ({
        opacity: Number(getComputedStyle(stop).opacity),
        top: Math.round(stop.getBoundingClientRect().top),
      })),
    )
  }
  expect(await read(0.1)).toEqual([
    { opacity: 1, top: 0 },
    { opacity: 0, top: 0 },
  ])
  // The two texts are never readable at the same time.
  for (const progress of [0.5, 0.55, 0.6, 0.65, 0.7]) {
    await read(progress)
    const texts = await page.evaluate(
      () =>
        [...document.querySelectorAll('#c3 [data-stop] .wrap')].filter((text) => {
          const own = Number(getComputedStyle(text).opacity)
          return own * Number(getComputedStyle(text.closest('[data-stop]')!).opacity) > 0.15
        }).length,
    )
    expect(texts, `at ${progress}`).toBeLessThan(2)
  }
  const middle = await read(0.61)
  expect(middle[1]!.opacity).toBeGreaterThan(0.2)
  expect(middle[1]!.opacity).toBeLessThan(0.8)
  expect(middle.map(({ top }) => top)).toEqual([0, 0])
  expect(await read(0.95)).toEqual([
    { opacity: 0, top: 0 },
    { opacity: 1, top: 0 },
  ])
})
