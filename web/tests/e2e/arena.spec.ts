import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import './helpers'

// C6: Choose Your Arena (plan section 7, F30 and F31).

const GAMES = ['CS2', 'Dota 2', 'League of Legends', 'Fortnite', 'PUBG']
const place = (i: number) => (i * 2 + 0.5) / 9
const live = (page: Page) =>
  page.waitForSelector('html[data-stage="live"][data-scroll="ready"]', { state: 'attached' })
const current = (page: Page) => page.locator('#c6 [aria-current]')
const tab = (page: Page, name: string) => page.locator('.arena-tabs').getByRole('button', { name })
const goTo = (page: Page, progress: number) =>
  page.evaluate((value) => {
    const section = document.getElementById('c6')!
    scrollTo({ top: section.offsetTop + (section.offsetHeight - innerHeight) * value, behavior: 'instant' })
  }, progress)
/** A small copy of the picture alone. */
async function picture(page: Page) {
  await page.evaluate(() => document.body.classList.add('no-page'))
  const shot = await page.screenshot()
  await page.evaluate(() => document.body.classList.remove('no-page'))
  return sharp(shot).removeAlpha().resize(64, 40, { fit: 'fill' }).raw().toBuffer()
}
const hidePage = (page: Page) =>
  page.addStyleTag({ content: '.no-page > *:not(#stage) { visibility: hidden !important }' })
const difference = (a: Buffer, b: Buffer) =>
  a.reduce((sum, value, i) => sum + Math.abs(value - b[i]!), 0) / a.length

test('every game has its own picture, forwards and backwards', async ({ page }) => {
  await page.goto('/?quality=low&theme=night&freeze=1&chapter=c6')
  await live(page)
  await hidePage(page)
  await expect(page.locator('#c6[data-travels]')).toHaveCount(1)
  const there: Buffer[] = []
  for (const [i, name] of GAMES.entries()) {
    await goTo(page, place(i))
    await expect(current(page)).toHaveText(name)
    await expect(page.locator('#c6').getByRole('heading', { name, exact: true })).toBeInViewport()
    await page.waitForTimeout(250)
    there.push(await picture(page))
  }
  for (const [i, a] of there.entries())
    for (const b of there.slice(i + 1)) expect(difference(a, b)).toBeGreaterThan(6)
  for (const i of [3, 1, 0]) {
    await goTo(page, place(i))
    await page.waitForTimeout(300)
    expect(difference(await picture(page), there[i]!), GAMES[i]).toBeLessThan(0.3)
  }
})

test('the arrow keys and Enter lead through the games, and the choice is announced', async ({ page }) => {
  await page.goto('/?quality=low&theme=night&chapter=c6&progress=0.02')
  await live(page)
  await expect(page.locator('#c6[data-travels]')).toHaveCount(1)
  await page.locator('#c6').getByRole('link', { name: 'All games' }).focus()
  await page.keyboard.press('Tab')
  await expect(tab(page, 'CS2')).toBeFocused()
  for (const [key, name] of [
    ['ArrowRight', 'Dota 2'],
    ['ArrowRight', 'League of Legends'],
    ['ArrowLeft', 'Dota 2'],
  ] as const) {
    await page.keyboard.press(key)
    await expect(tab(page, name)).toBeFocused()
    await expect(current(page)).toHaveText(name)
  }
  await expect(page.locator('[data-announce]')).toHaveText('Dota 2, 2 of 5')
  // The Tab key previews a game, Enter goes there and stays.
  for (let i = 0; i < 3; i++) await page.keyboard.press('Tab')
  await expect(tab(page, 'PUBG')).toBeFocused()
  await expect(current(page)).toHaveText('PUBG')
  await page.keyboard.press('Enter')
  await expect
    .poll(() =>
      page.evaluate(() => {
        const section = document.getElementById('c6')!
        return (scrollY - section.offsetTop) / (section.offsetHeight - innerHeight)
      }),
    )
    .toBeGreaterThan(0.9)
  await expect(page.locator('#c6').getByRole('heading', { name: 'PUBG' })).toBeInViewport()
})

test('a quick hand over the names never makes the picture jump or go dark', async ({ page }) => {
  await page.goto('/?quality=low&theme=night&chapter=c6&progress=0.05')
  await live(page)
  await expect(page.locator('#c6[data-travels]')).toHaveCount(1)
  await page.waitForTimeout(700)
  // The place of the first game in every frame, in screens.
  await page.evaluate(() => {
    const places: Array<[number, number]> = []
    Object.assign(window, { __places: places })
    const first = document.querySelector<HTMLElement>('.arena-row > li')!
    const sample = () => {
      places.push([
        -Number(/translate3d\((-?[\d.]+)%/.exec(first.style.transform)?.[1] ?? 0) / 100,
        performance.now(),
      ])
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  await hidePage(page)
  for (const name of ['PUBG', 'CS2', 'Fortnite', 'Dota 2', 'PUBG', 'CS2', 'League of Legends']) {
    await tab(page, name).hover()
    await page.waitForTimeout(90)
  }
  // In the middle of it the screen is still full of picture.
  const { channels } = await sharp(await picture(page), {
    raw: { width: 64, height: 40, channels: 3 },
  }).stats()
  expect(Math.max(...channels.map(({ mean }) => mean))).toBeGreaterThan(12)
  await expect(current(page)).toHaveText('League of Legends')
  // The hand leaves: back to where the visitor has scrolled to.
  await page.mouse.move(400, 300)
  await expect(current(page)).toHaveText('CS2')
  const places = await page.evaluate(
    () => (window as unknown as { __places: Array<[number, number]> }).__places,
  )
  // Per sixtieth of a second. On a busy computer one frame takes longer, and the way in it is longer too.
  const steps = places.slice(1).map(([value, time], i) => {
    const [before, start] = places[i]!
    return Math.abs(value - before) / Math.max(1, (time - start) / (1000 / 60))
  })
  expect(Math.max(...places.map(([value]) => value))).toBeGreaterThan(1)
  expect(Math.max(...steps)).toBeLessThan(0.75)
})

test('phones swipe through the games', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 664 },
    hasTouch: true,
    isMobile: true,
  })
  const page = await context.newPage()
  await page.goto('/?quality=low&theme=night&freeze=1&chapter=c6')
  await live(page)
  await hidePage(page)
  await expect(page.locator('#c6[data-travels]')).toHaveCount(0)
  const row = page.locator('.arena-row')
  let before: Buffer | null = null
  for (const [i, name] of GAMES.entries()) {
    await row.evaluate(
      (element, k) => element.scrollTo({ left: k * element.clientWidth, behavior: 'instant' }),
      i,
    )
    await expect(current(page)).toHaveText(name)
    const box = (await page.locator('#c6').getByRole('heading', { name, exact: true }).boundingBox())!
    expect(box.x, name).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width, name).toBeLessThanOrEqual(390)
    await page.waitForTimeout(250)
    const now = await picture(page)
    if (before) expect(difference(now, before), name).toBeGreaterThan(6)
    before = now
  }
  // The lines below are links to the games, large enough for a finger.
  await tab(page, 'Dota 2').tap()
  await expect(current(page)).toHaveText('Dota 2')
  await expect.poll(() => row.evaluate((element) => element.scrollLeft)).toBe(390)
  await context.close()
})

test('without 3D the games are the same row, with still pictures', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('qcore-graphics', 'off'))
  await page.goto('/?theme=night')
  await page.waitForSelector('html[data-scroll="ready"]', { state: 'attached' })
  await page.locator('#c6').evaluate((section) => section.scrollIntoView({ behavior: 'instant' }))
  await expect(page.locator('#c6 [data-still="loaded"]').first()).toBeVisible()
  await tab(page, 'Fortnite').click()
  await expect(page.locator('#c6').getByRole('heading', { name: 'Fortnite' })).toBeInViewport({ ratio: 0.9 })
  await expect(current(page)).toHaveText('Fortnite')
  await expect(page.locator('#c6 [data-arena="storm"] [data-still="loaded"]')).toBeVisible()
})
