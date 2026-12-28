import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import './helpers'

// C4: the stacking branch cards (plan section 7, F03 and F12).

const NAMES = ['Tabarja', 'Aqua', 'Kfarhabab', 'Zouk']
const rest = (i: number) => (i * 1.5 + 0.25) / 5
const live = (page: Page) =>
  page.waitForSelector('html[data-stage="live"][data-scroll="ready"]', { state: 'attached' })
const cardsLive = (page: Page) => page.waitForSelector('html[data-cards="live"]', { state: 'attached' })
const card = (page: Page, name: string) => page.getByRole('article', { name: `Qcore ${name}` })
const goTo = (page: Page, progress: number) =>
  page.evaluate((value) => {
    const section = document.getElementById('c4')!
    scrollTo({ top: section.offsetTop + (section.offsetHeight - innerHeight) * value, behavior: 'instant' })
  }, progress)
/** Can be seen and clicked: nothing of another card or of the header lies on top of it. */
const reachable = (page: Page, name: string) =>
  card(page, name)
    .getByRole('link')
    .evaluateAll((links) =>
      links.map((link) => {
        const box = link.getBoundingClientRect()
        const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
        return link.checkVisibility({ opacityProperty: true }) && link.contains(top)
      }),
    )

for (const [width, height] of [
  [1440, 900],
  [390, 844],
  [320, 640],
  [844, 390],
] as const)
  test(`every card gets its moment, forwards and backwards (${width}x${height})`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/?quality=low&theme=night&chapter=c4')
    await live(page)
    await cardsLive(page)
    await expect(page.locator('#c4')).not.toHaveAttribute('data-unpinned')
    for (const i of [0, 1, 2, 3, 2, 1, 0]) {
      await goTo(page, rest(i))
      const name = NAMES[i]!
      await expect.poll(() => reachable(page, name), name).toEqual([true, true, true])
      await expect(page.locator('#c4 [aria-current]')).toHaveText(name)
      const heading = (await card(page, name).getByRole('heading').boundingBox())!
      expect(heading.x).toBeGreaterThanOrEqual(0)
      const wide = await card(page, name)
        .getByRole('heading')
        .evaluate((element) => element.scrollWidth - element.clientWidth)
      expect(wide, `${name} fits`).toBeLessThanOrEqual(0)
      // The other cards must not show through.
      for (const other of NAMES.filter((item) => item !== name))
        expect(await reachable(page, other), `${other} behind ${name}`).toEqual([false, false, false])
    }
  })

test('the text of a card never shows through the picture of the next one', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?quality=low&theme=night&freeze=1&chapter=c4')
  await live(page)
  await cardsLive(page)
  // Only the texts of the first card, in a colour that no picture contains.
  await page.addStyleTag({
    content:
      '#c4 .branch-slot:first-child * { color: #f0f !important; background-color: #f0f !important } #c4 .branch-slot:first-child ::before { display: none !important }',
  })
  for (const part of [0.5, 0.7, 0.9]) {
    await goTo(page, (0.5 + part) / 5)
    await page.waitForTimeout(250)
    const top = await page.evaluate(() => {
      const frame = document.querySelectorAll('.branch-card')[1]!.getBoundingClientRect()
      return Math.ceil(frame.top)
    })
    const { data, info } = await sharp(await page.screenshot())
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    let through = 0
    for (let y = top + 24; y < info.height; y++)
      for (let x = 0; x < info.width; x++) {
        const at = (y * info.width + x) * 3
        if (data[at]! > 200 && data[at + 1]! < 60 && data[at + 2]! > 200) through++
      }
    expect(through, `at ${part}`).toBe(0)
  }
})

test('the names jump to their card, Skip leaves the stack', async ({ page }) => {
  await page.goto('/?quality=low&theme=night&chapter=c4')
  await live(page)
  await cardsLive(page)
  const nav = page.getByRole('navigation', { name: 'Jump to a branch' })
  for (const i of [3, 1]) {
    await nav.getByRole('link', { name: NAMES[i]! }).click()
    await expect.poll(() => reachable(page, NAMES[i]!)).toEqual([true, true, true])
    await expect(nav.getByRole('link', { name: NAMES[i]! })).toHaveAttribute('aria-current', 'true')
  }
  await nav.getByRole('link', { name: 'Skip the branches' }).click()
  await expect(page.getByRole('heading', { name: 'Look inside' })).toBeInViewport()
})

test('the Tab key reaches the buttons of every card in the right place', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?quality=low&theme=night&chapter=c4')
  await live(page)
  await cardsLive(page)
  await page.getByRole('link', { name: 'Skip the branches' }).focus()
  const order = NAMES.flatMap((name) => [
    ...(name === 'Tabarja' || name === 'Aqua' ? [`Near me: distance to Qcore ${name}`] : []),
    `Directions to Qcore ${name}`,
    `WhatsApp Qcore ${name}`,
    `View branch ${name}`,
  ])
  for (const label of order) {
    await page.keyboard.press('Tab')
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const element = document.activeElement!
            const box = element.getBoundingClientRect()
            const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
            return `${element.getAttribute('aria-label')} ${element.contains(top) ? 'visible' : 'hidden'}`
          }),
        label,
      )
      .toBe(`${label} visible`)
  }
})

test('the picture moves like water under the mouse and under a tap, then calms down', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/?quality=low&theme=night&chapter=c4&progress=0.05')
  await live(page)
  await cardsLive(page)
  await page.waitForSelector('html[data-extras]', { state: 'attached' })
  await page.addStyleTag({ content: 'body > *:not(#stage), .crosshair { opacity: 0 !important }' })
  // Sharp edges of the logo sign are the only thing in this area that does not move by itself.
  const clip = { x: 830, y: 170, width: 180, height: 60 }
  const shot = async () =>
    sharp(await page.screenshot({ clip }))
      .removeAlpha()
      .raw()
      .toBuffer()
  const change = (a: Buffer, b: Buffer) =>
    a.reduce((sum, value, i) => sum + Math.abs(value - b[i]!), 0) / a.length
  await page.waitForTimeout(800)
  const calm = await shot()
  const usual = change(calm, await shot())
  for (let i = 0; i < 24; i++) await page.mouse.move(800 + i * 10, 170 + (i % 6) * 14)
  await page.waitForTimeout(120)
  expect(change(calm, await shot())).toBeGreaterThan(usual + 1.5)
  await page.waitForTimeout(5000)
  const after = await shot()
  // The pointer moves the picture a few pixels on purpose, so it is compared with itself.
  expect(change(after, await shot())).toBeLessThan(usual + 0.8)
  await page.evaluate(() =>
    document
      .getElementById('c4')!
      .dispatchEvent(new PointerEvent('pointerdown', { clientX: 900, clientY: 200, bubbles: true })),
  )
  await page.waitForTimeout(200)
  expect(change(after, await shot())).toBeGreaterThan(usual + 0.8)
})

test('Near me shows the distance only after a tap and sends nothing', async ({ browser }) => {
  const context = await browser.newContext({
    geolocation: { latitude: 33.8938, longitude: 35.5018 },
    permissions: ['geolocation'],
  })
  const page = await context.newPage()
  await page.addInitScript(() => localStorage.setItem('qcore-graphics', 'off'))
  await page.goto('/')
  await page.waitForSelector('html[data-ready]', { state: 'attached' })
  const tabarja = card(page, 'Tabarja')
  await expect(tabarja).not.toContainText('km')
  const sent: string[] = []
  page.on('request', (request) => sent.push(request.url() + (request.postData() ?? '')))
  await tabarja.getByRole('button', { name: /^Near me/ }).click()
  await expect(tabarja).toContainText('About 19 km from you')
  await expect(card(page, 'Aqua')).toContainText(/About \d+ km from you/)
  // The exact place of these two is not known yet, so nothing may be claimed.
  await expect(card(page, 'Zouk')).not.toContainText('km')
  expect(sent.filter((text) => /33\.8|35\.5/.test(text))).toEqual([])
  await context.close()
})

test('Near me explains a refusal', async ({ browser }) => {
  const context = await browser.newContext({ permissions: [] })
  const page = await context.newPage()
  await page.addInitScript(() => {
    localStorage.setItem('qcore-graphics', 'off')
    navigator.geolocation.getCurrentPosition = (_, refuse) =>
      refuse!({ code: 1, PERMISSION_DENIED: 1 } as GeolocationPositionError)
  })
  await page.goto('/')
  await page.waitForSelector('html[data-ready]', { state: 'attached' })
  await card(page, 'Aqua')
    .getByRole('button', { name: /^Near me/ })
    .click()
  await expect(page.getByText('Your browser did not share your location.')).toBeVisible()
  await context.close()
})

test('without 3D and with less motion it is a normal list with pictures', async ({ browser }) => {
  for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion })
    const page = await context.newPage()
    if (reducedMotion === 'no-preference')
      await page.addInitScript(() => localStorage.setItem('qcore-graphics', 'off'))
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-quality', 'off')
    await expect(page.getByRole('heading', { name: 'Four cores' })).toBeVisible()
    let below = 0
    for (const name of NAMES) {
      const article = card(page, name)
      await article.scrollIntoViewIfNeeded()
      await expect
        .poll(() => article.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(300)
      const top = await article.evaluate((element) => element.getBoundingClientRect().top + scrollY)
      expect(top).toBeGreaterThan(below)
      below = top + (await article.evaluate((element) => element.getBoundingClientRect().height))
    }
    const link = page
      .getByRole('navigation', { name: 'Jump to a branch' })
      .getByRole('link', { name: 'Zouk' })
    // First scroll, then tap, like a person. In the same instant the smooth scrolling has not noticed the jump yet.
    await link.scrollIntoViewIfNeeded()
    await page.waitForTimeout(250)
    await link.click()
    await expect(card(page, 'Zouk').getByRole('heading')).toBeInViewport()
    await context.close()
  }
})

test('without JavaScript all branches can be read and reached', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/')
  for (const name of NAMES)
    await expect(card(page, name).getByRole('link', { name: `WhatsApp Qcore ${name}` })).toBeVisible()
  const tops = await Promise.all(NAMES.map(async (name) => (await card(page, name).boundingBox())!.y))
  expect(new Set(tops).size).toBe(4)
  await context.close()
})
