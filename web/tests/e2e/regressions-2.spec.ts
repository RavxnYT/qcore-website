import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import { pageVisible } from './helpers'

// One test for each bug from the third and fourth review (REVIEW.md), with the steps from the report.

const live = (page: Page) =>
  page.waitForSelector('html[data-stage="live"][data-scroll="ready"]', { state: 'attached' })
const cardsLive = (page: Page) => page.waitForSelector('html[data-cards="live"]', { state: 'attached' })
const chapterLink = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Sections of this page' }).getByRole('link', { name })
const covering = (page: Page) =>
  page.waitForFunction(() => {
    const [, hidden] = window.__qcore.transition()
    return hidden! > 0.1 && hidden! < 0.9
  })
const topOf = (page: Page, id: string) =>
  page.evaluate((chapter) => Math.abs(document.getElementById(chapter)!.getBoundingClientRect().top), id)

for (const theme of ['night', 'day'] as const)
  test(`BUG-033: a click on Book during the wipe opens Book (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`/?quality=low&theme=${theme}`)
    await live(page)
    const book = (await page
      .locator('header')
      .getByRole('link', { name: 'Book', exact: true })
      .boundingBox())!
    await chapterLink(page, 'Exit').click()
    await covering(page)
    await page.mouse.click(book.x + book.width / 2, book.y + book.height / 2)
    await expect(page).toHaveURL('/book')
    await pageVisible(page)
    await expect(page.locator('main h1')).toBeFocused()
  })

test('BUG-033: the last of two clicks in the chapter list wins', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?quality=low&theme=night')
  await live(page)
  await chapterLink(page, 'Exit').click()
  await covering(page)
  await chapterLink(page, 'Branches').click()
  await expect(page).toHaveURL(/#c4$/)
  await expect.poll(() => topOf(page, 'c4')).toBeLessThan(3)
  await pageVisible(page)
  // Back during a wipe stays where Back leads to.
  await chapterLink(page, 'Exit').click()
  await covering(page)
  await page.goBack()
  await pageVisible(page)
  await expect(page).toHaveURL(/#c4$/)
  expect(await topOf(page, 'c4')).toBeLessThan(3)
})

test('BUG-034: a trackpad moves a wide table sideways, and the page up and down', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 844 })
  await page.goto('/pricing?quality=low&theme=night')
  await live(page)
  // As with packages that contain a lot. The table of today fits.
  await page.addStyleTag({ content: 'table { min-width: 1100px !important }' })
  // The smooth scrolling has to be running, because it was the reason.
  await page.waitForSelector('html.lenis', { state: 'attached' })
  const table = page.getByRole('region', { name: 'Price comparison' })
  await table.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForTimeout(300)
  const box = (await table.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  const before = await page.evaluate(() => scrollY)
  // A finger is never exactly level.
  for (let i = 0; i < 4; i++) await page.mouse.wheel(130, i % 2 ? 0 : 3)
  await expect
    .poll(() => table.evaluate((element) => element.scrollWidth - element.clientWidth - element.scrollLeft))
    .toBeLessThan(2)
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(30)
  await page.mouse.wheel(0, 200)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 100)
})

test('BUG-035: after Back the focus is on something that can be seen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?quality=low&theme=night')
  await live(page)
  const play = chapterLink(page, 'Play')
  await play.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#c3')).toBeFocused()
  await expect.poll(() => topOf(page, 'c3')).toBeLessThan(3)
  await pageVisible(page)
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'See table prices' })).toBeFocused()
  await page.goBack()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  await expect(play).toBeFocused()
  await expect(play).toBeInViewport()
  await page.goForward()
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(1000)
  await expect
    .poll(() =>
      page.evaluate(() => {
        const { top, bottom } = document.activeElement!.getBoundingClientRect()
        return document.activeElement!.id !== '' || (top >= 0 && bottom <= innerHeight)
      }),
    )
    .toBe(true)
})

for (const [width, height] of [
  [1440, 900],
  [390, 844],
] as const)
  test(`BUG-030: a link to a branch opens that branch in a new tab (${width}x${height})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/?quality=low&theme=night#branch-zouk')
    await live(page)
    await cardsLive(page)
    await expect(page.locator('#c4 [aria-current]')).toHaveText('Zouk')
    for (const name of ['Directions to Qcore Zouk', 'WhatsApp Qcore Zouk', 'View branch Zouk']) {
      const link = page.getByRole('link', { name })
      const onTop = () =>
        link.evaluate((element) => {
          const { x, y, width: w, height: h } = element.getBoundingClientRect()
          return element.contains(document.elementFromPoint(x + w / 2, y + h / 2))
        })
      await expect.poll(onTop, name).toBe(true)
    }
    // After a reload the visitor stays where they were, not where the address points to.
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await page.waitForTimeout(300)
    await page.reload()
    await live(page)
    await page.waitForTimeout(500)
    expect(await page.evaluate(() => scrollY)).toBeLessThan(50)
  })

for (const [width, height] of [
  [844, 390],
  [667, 375],
  [932, 430],
] as const)
  test(`BUG-031: the sign stands beside the longest branch name (${width}x${height})`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    for (const quality of ['low', 'off']) {
      await page.goto(`/?quality=${quality}&theme=night&freeze=1&chapter=c4&progress=0.65`)
      if (quality === 'low') await cardsLive(page)
      else {
        await page.locator('#branch-kfarhabab').evaluate((card) => card.scrollIntoView({ block: 'center' }))
        await expect(page.locator('#branch-kfarhabab [data-still="loaded"]')).toHaveCount(1)
      }
      await page.addStyleTag({ content: 'header, .hud, .branch-text h3 { opacity: 0 !important }' })
      await page.waitForTimeout(300)
      const clip = await page.locator('#branch-kfarhabab h3').evaluate((heading) => {
        const range = document.createRange()
        range.selectNodeContents(heading)
        const { x, y, width: w, height: h } = range.getBoundingClientRect()
        return { x, y: Math.max(0, y), width: w, height: h }
      })
      const signIn = async (area: typeof clip) => {
        const data = await sharp(await page.screenshot({ clip: area }))
          .removeAlpha()
          .raw()
          .toBuffer()
        let count = 0
        for (let at = 0; at < data.length; at += 3)
          if (data[at + 1]! > 170 && data[at]! < 120 && data[at + 2]! < 120) count++
        return count
      }
      expect(await signIn(clip), `${quality}: under the name`).toBe(0)
      // The sign is there, on the right of the name and above. Otherwise this test would find nothing for the wrong
      // reason.
      const right = clip.x + clip.width
      const card = (await page.locator('#branch-kfarhabab .branch-frame').boundingBox())!
      const top = Math.max(0, card.y + 40)
      const beside = { x: right, y: top, width: width - right - 40, height: clip.y + clip.height - top }
      expect(await signIn(beside), `${quality}: beside the name`).toBeGreaterThan(300)
    }
  })

for (const quality of ['low', 'medium', 'high'] as const)
  test(`BUG-032, BUG-036: no graphics warning in the whole story (${quality})`, async ({
    playwright,
    launchOptions,
    channel,
    baseURL,
  }) => {
    // A fresh browser, because compiled programs are kept and are then silent.
    const browser = await playwright.chromium.launch({ ...launchOptions, channel })
    try {
      const page = await browser.newPage({ baseURL, viewport: { width: 1280, height: 800 } })
      const messages: string[] = []
      page.on('console', (message) => {
        // Comes from inside React Three Fiber, not from this project.
        if (/error|warning/.test(message.type()) && !message.text().includes('THREE.Clock'))
          messages.push(message.text().slice(0, 400))
      })
      await page.goto(`/?quality=${quality}&theme=night&chapter=c4&progress=0.35`)
      await live(page)
      await cardsLive(page)
      const complete = () =>
        page.evaluate(() => {
          const { mounted, expected, prepared } = window.__qcore.scenes()
          return expected.every((id) => mounted.includes(id) && prepared.includes(id))
        })
      await expect.poll(complete, { timeout: 15_000 }).toBe(true)
      // Water under the pointer.
      await page.mouse.move(500, 300)
      await page.mouse.move(700, 350, { steps: 12 })
      await page.waitForTimeout(400)
      for (const id of ['c1', 'c2', 'c3', 'c5', 'c6', 'c11']) {
        await page.evaluate((chapter) => document.getElementById(chapter)!.scrollIntoView(), id)
        await expect.poll(complete, { timeout: 15_000 }).toBe(true)
        await page.waitForTimeout(200)
      }
      expect(messages).toEqual([])
    } finally {
      await browser.close()
    }
  })
