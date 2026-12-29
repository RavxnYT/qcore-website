import { expect, test } from '@playwright/test'
import sharp from 'sharp'
import './helpers'
import { goTo, openPhone, PHONES } from './phone-helpers'

for (const [name, width, height, bar] of [
  ...PHONES,
  ['tall phone', 360, 764, 56],
  ['held sideways', 780, 300, 56],
] as const)
  test(`no chapter flickers between standing still and scrolling (${name})`, async ({ browser }) => {
    // Without freeze, like for visitors: the page measures itself again whenever its height changes.
    const page = await openPhone(browser, width, height, bar, 'theme=night')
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
  const page = await openPhone(browser, 390, 664, 85, 'theme=night&chapter=c4&progress=0.35')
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
    const page = await openPhone(browser, width, height, bar, 'theme=night&freeze=1&chapter=c4')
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
  const page = await openPhone(browser, 390, 664, 85, 'theme=night')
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
        const free = '.arena-row, .overflow-hidden, .overflow-x-auto, svg, dialog, .sr-only'
        // In those rows everything has to fit on its own card instead.
        const beyond = (element: Element) => {
          const card = element.closest('.arena-row > li')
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
