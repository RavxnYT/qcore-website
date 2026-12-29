import { expect, test, type Browser, type Page } from '@playwright/test'
import sharp from 'sharp'
import './helpers'

// Phones as they really are: much lower than the size in their data sheet, because the browser needs room too, and
// with an address bar that comes and goes while scrolling.

/** Width, height without the browser bars, and height of the bar that slides away. */
const PHONES = [
  ['small Android', 360, 560, 80],
  ['iPhone SE', 375, 553, 75],
  ['iPhone', 390, 664, 85],
  ['large Android', 412, 730, 60],
] as const

const open = async (browser: Browser, width: number, height: number, bar: number, query: string) => {
  const context = await browser.newContext({
    viewport: { width, height: height + bar },
    hasTouch: true,
    isMobile: true,
  })
  const page = await context.newPage()
  await page.goto(`/?quality=low&${query}`)
  await page.waitForSelector('html[data-stage="live"][data-scroll="ready"]', { state: 'attached' })
  // Loading a page resets this, so it comes afterwards, together with the event of a new screen size.
  const client = await context.newCDPSession(page)
  await client.send('Emulation.setSmallViewportHeightDifferenceOverride', { difference: bar })
  await page.evaluate(() => dispatchEvent(new Event('resize')))
  await page.waitForTimeout(500)
  const free = await page.locator('#c5 .rig-names').evaluate((element) => element.clientHeight)
  expect(free, 'the address bar is imitated').toBe(height)
  return page
}
const goTo = (page: Page, id: string, progress: number) =>
  page.evaluate(
    ([chapter, value]) => {
      const section = document.getElementById(chapter)!
      const screen = section.querySelector<HTMLElement>('[data-pinned-screen]')!.offsetHeight
      scrollTo({ top: section.offsetTop + (section.offsetHeight - screen) * value, behavior: 'instant' })
    },
    [id, progress] as const,
  )

for (const [name, width, height, bar] of PHONES)
  test(`texts and buttons stay clear of the address bar and the header (${name})`, async ({ browser }) => {
    const page = await open(browser, width, height, bar, 'theme=night&freeze=1')
    // The canvas has the full height, so it never has to change its size.
    expect(await page.locator('canvas').evaluate((canvas) => canvas.clientHeight)).toBe(height + bar)
    for (const [id, progress, texts] of [
      ['c1', 0, ['#c1 h1', '#c1 .btn']],
      ['c2', 0.32, ['#c2 [data-stop]:nth-of-type(2) h3', '#c2 [data-stop]:nth-of-type(2) .btn']],
      ['c3', 0.1, ['#c3 [data-lead] h3', '#c3 [data-lead] p']],
      ['c3', 0.47, ['#c3 [data-stop] h3', '#c3 [data-stop] .btn']],
      ['c4', 0.05, ['#branch-tabarja h3', '#branch-tabarja .btn']],
      ['c5', 0.05, ['#c5 h2', '#c5 p']],
      ['c5', 1, ['#c5 .rig-end h3', '#c5 .rig-end .btn']],
    ] as const) {
      await expect(page.locator(`#${id}`)).not.toHaveAttribute('data-unpinned')
      await goTo(page, id, progress)
      await page.waitForTimeout(250)
      const top = await page.evaluate(() => {
        const box = document.querySelector('.site-bar')!.getBoundingClientRect()
        return box.bottom
      })
      for (const selector of texts)
        for (const element of await page.locator(selector).all()) {
          if (!(await element.isVisible())) continue
          const box = (await element.boundingBox())!
          const label = `${id} ${progress} ${selector} ${JSON.stringify(box)}`
          expect(box.y, label).toBeGreaterThan(top - 1)
          expect(box.y + box.height, label).toBeLessThanOrEqual(height + 1)
          expect(box.x, label).toBeGreaterThanOrEqual(0)
          expect(box.x + box.width, label).toBeLessThanOrEqual(width)
        }
    }
    await page.context().close()
  })

for (const [name, width, height, bar] of [
  ...PHONES,
  ['tall phone', 360, 764, 56],
  ['held sideways', 780, 300, 56],
] as const)
  test(`no chapter flickers between standing still and scrolling (${name})`, async ({ browser }) => {
    // Without freeze, like for visitors: the page measures itself again whenever its height changes.
    const page = await open(browser, width, height, bar, 'theme=night')
    for (const size of [100, 120, 150, 200]) {
      await page.evaluate((percent) => {
        document.documentElement.style.fontSize = `${percent}%`
      }, size)
      await page.waitForTimeout(900)
      const changes = await page.evaluate(async () => {
        const seen: string[] = []
        const state = () => [...document.querySelectorAll('[data-unpinned]')].map(({ id }) => id).join()
        let last = state()
        for (let i = 0; i < 40; i++) {
          await new Promise((done) => setTimeout(done, 30))
          if (state() !== last) seen.push((last = state()) || 'none')
        }
        return seen
      })
      expect(changes, `type at ${size}%`).toEqual([])
      // At the usual size every chapter fits on every phone held upright, so everybody sees the 3D version.
      if (size === 100 && width < height)
        expect(await page.locator('[data-unpinned]').evaluateAll((all) => all.map(({ id }) => id))).toEqual(
          [],
        )
    }
    await page.context().close()
  })

test('nothing jumps when the address bar slides away', async ({ browser }) => {
  const page = await open(browser, 390, 664, 85, 'theme=night&chapter=c4&progress=0.35')
  await page.waitForSelector('html[data-cards="live"]', { state: 'attached' })
  const read = () =>
    page.evaluate(() => {
      const canvas = document.querySelector('canvas')!
      const card = document.querySelectorAll('.branch-frame')[1]!.getBoundingClientRect()
      return [canvas.width, canvas.height, scrollY, Math.round(card.top), Math.round(card.height)].join()
    })
  const before = await read()
  // What a phone reports again and again while the bar moves.
  await page.evaluate(async () => {
    for (let i = 0; i < 6; i++) {
      dispatchEvent(new Event('resize'))
      await new Promise((done) => setTimeout(done, 60))
    }
  })
  await page.waitForTimeout(400)
  expect(await read()).toBe(before)
  await page.context().close()
})

test('the sign stands above the branch name, never behind it', async ({ browser }) => {
  test.slow()
  for (const [name, width, height, bar] of PHONES) {
    const page = await open(browser, width, height, bar, 'theme=night&freeze=1&chapter=c4')
    await page.waitForSelector('html[data-cards="live"]', { state: 'attached' })
    await page.addStyleTag({
      content: '.no-text .branch-text, .no-text :is(header, .hud) { opacity: 0 !important }',
    })
    for (const [i, slug] of ['tabarja', 'aqua', 'kfarhabab', 'zouk'].entries()) {
      await goTo(page, 'c4', (i * 1.5 + 0.25) / 5)
      await page.waitForTimeout(300)
      const heading = (await page.locator(`#branch-${slug} h3`).boundingBox())!
      await page.evaluate(() => document.body.classList.add('no-text'))
      const shot = sharp(await page.screenshot()).removeAlpha()
      await page.evaluate(() => document.body.classList.remove('no-text'))
      const green = async (top: number, size: number) => {
        const area = { left: 0, top: Math.round(top), width, height: Math.round(size) }
        const data = await shot.clone().extract(area).raw().toBuffer()
        let count = 0
        for (let at = 0; at < data.length; at += 3)
          if (data[at + 1]! > 170 && data[at]! < 120 && data[at + 2]! < 120) count++
        return count
      }
      // The frame of the card is green too: two pixels in every row.
      expect(await green(heading.y, heading.height), `${name} ${slug}`).toBeLessThan(heading.height * 5)
      const card = (await page.locator(`#branch-${slug} .branch-frame`).boundingBox())!
      const above = await green(card.y + 40, heading.y - card.y - 42)
      expect(above, `${name} ${slug}: the sign is there`).toBeGreaterThan(900)
    }
    await page.context().close()
  }
})

test('"Skip the tour" is only there during the tour', async ({ browser }) => {
  const page = await open(browser, 390, 664, 85, 'theme=night')
  const skip = page.getByRole('link', { name: 'Skip the tour' })
  const shown = () => skip.evaluate((link) => Number(getComputedStyle(link).opacity))
  await page.evaluate(() => {
    scrollTo({ top: document.getElementById('c2')!.offsetTop - innerHeight / 2, behavior: 'instant' })
  })
  await expect.poll(shown).toBe(0)
  await goTo(page, 'c2', 0.3)
  await expect.poll(shown).toBe(1)
  await page.context().close()
})

test('no page is wider than the phone', async ({ browser }) => {
  test.slow()
  for (const width of [320, 360, 390, 430]) {
    const context = await browser.newContext({
      viewport: { width, height: 640 },
      hasTouch: true,
      isMobile: true,
    })
    await context.addInitScript(() => localStorage.setItem('qcore-graphics', 'off'))
    const page = await context.newPage()
    for (const path of ['/', '/branches', '/branches/zouk', '/games', '/pricing', '/tournaments', '/book']) {
      await page.goto(path)
      await page.waitForSelector('html[data-ready]', { state: 'attached' })
      const outside = await page.evaluate(() => {
        const right = document.documentElement.clientWidth + 1
        // Rows that are made for swiping, and moving lines, may go on outside.
        const free = '.class-row, .arena-row, .overflow-hidden, .overflow-x-auto, svg, dialog, .sr-only'
        // In those rows everything has to fit on its own card instead.
        const beyond = (element: Element) => {
          const card = element.closest('.class-row > li, .arena-row > li')
          const end = card ? card.getBoundingClientRect().right + 1 : right
          return (card || !element.closest(free)) && element.getBoundingClientRect().right > end
        }
        return [...document.querySelectorAll('header *, main *, footer *')]
          .filter(beyond)
          .map((element) => `${element.tagName} ${element.className}`.slice(0, 60))
      })
      expect(outside, `${path} at ${width}`).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(width)
    }
    await context.close()
  }
})
