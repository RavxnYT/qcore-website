import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import './helpers'

// C8: The Tournament (plan section 7, F11, F15, F35).

const live = (page: Page) =>
  page.waitForSelector('html[data-stage="live"][data-scroll="ready"]', { state: 'attached' })
const goTo = async (page: Page, progress: number) => {
  await page.evaluate((value) => {
    const section = document.getElementById('c8')!
    const screen = document.getElementById('stage')!.offsetHeight
    scrollTo({ top: section.offsetTop + (section.offsetHeight - screen) * value, behavior: 'instant' })
  }, progress)
  await page.waitForTimeout(250)
}
const chapter = (page: Page) => page.locator('#c8')
const stop = (page: Page, i: number) => chapter(page).locator('[data-stop]').nth(i)

test('all three situations have their own text and button', async ({ page }) => {
  // Test mode stands still on Monday 28 December 2026, 20:00 in Beirut. The demo event is on Saturday at 17:00.
  await page.goto('/?quality=low&theme=night&freeze=1&chapter=c8')
  await live(page)
  await expect(chapter(page).getByRole('heading', { name: 'Next tournament' })).toBeVisible()
  await expect(chapter(page).getByRole('timer')).toContainText(/\d days, 21 hours and 0 minutes/)
  await expect(stop(page, 0).getByRole('link', { name: 'Register on WhatsApp' })).toHaveAttribute(
    'href',
    /^https:\/\/wa\.me\/961\d+\?text=.*register/,
  )
  await expect(stop(page, 1)).toContainText('3 of 8 places left')

  await page.goto('/?quality=low&theme=night&freeze=1&chapter=c8&event=live')
  await live(page)
  await expect(chapter(page).getByRole('heading', { name: 'Live now' })).toBeVisible()
  await expect(chapter(page).getByRole('timer')).toHaveCount(0)
  await expect(chapter(page)).not.toContainText('Register')
  await expect(chapter(page)).not.toContainText('places left')
  await expect(stop(page, 0).getByRole('link', { name: 'Come and watch' })).toHaveAttribute(
    'href',
    /google\.com\/maps/,
  )

  await page.goto('/?quality=low&theme=night&freeze=1&chapter=c8&event=none')
  await live(page)
  await expect(chapter(page).getByRole('heading', { name: 'Next bracket is loading' })).toBeVisible()
  await expect(chapter(page)).not.toContainText('$')
  await expect(stop(page, 0).getByRole('link', { name: 'Tell me first' })).toHaveAttribute(
    'href',
    /^https:\/\/wa\.me\/961\d+\?text=.*next%20tournament/,
  )
})

test('the countdown runs', async ({ page }) => {
  await page.goto('/?quality=low&theme=night&chapter=c8')
  await live(page)
  // On a Saturday evening the demo event is running and there is nothing to count.
  if ((await chapter(page).getAttribute('data-event')) === 'live') return
  const seconds = chapter(page).locator('.countdown b').last()
  const first = await seconds.textContent()
  await expect(seconds).not.toHaveText(first!, { timeout: 3000 })
  await expect(seconds).toHaveText(/^[0-5]\d$/)
})

test('the trophy plays forwards and backwards, and the prizes count up to the exact sum', async ({
  page,
}) => {
  await page.goto('/?quality=low&theme=night&freeze=1&chapter=c8')
  await live(page)
  const box = (await page.locator('[data-gl-anchor="c8-trophy"]').boundingBox())!
  const picture = async () =>
    sharp(await page.screenshot({ clip: box }))
      .removeAlpha()
      .resize(80, 80, { fit: 'fill' })
      .raw()
      .toBuffer()
  const difference = (a: Buffer, b: Buffer) =>
    a.reduce((sum, value, i) => sum + Math.abs(value - b[i]!), 0) / a.length
  const places = [0.38, 0.5, 0.62, 0.86, 1]
  const there: Buffer[] = []
  for (const at of places) {
    await goTo(page, at)
    there.push(await picture())
  }
  for (const [i, a] of there.entries())
    for (const b of there.slice(i + 1)) expect(difference(a, b)).toBeGreaterThan(1)
  for (const i of [3, 1, 4, 0, 2]) {
    await goTo(page, places[i]!)
    expect(difference(await picture(), there[i]!), `progress ${places[i]}`).toBeLessThan(0.05)
  }
  const total = page.locator('.prize-total')
  await goTo(page, 0.56)
  const counting = Number((await total.textContent())!.replace(/\D/g, ''))
  expect(counting).toBeGreaterThan(0)
  expect(counting).toBeLessThan(500)
  await goTo(page, 0.9)
  await expect(total).toHaveText('$500')
  await expect(page.locator('.prize-list b')).toHaveText(['$300', '$150', '$50'])
})

test('nothing stands under the header or outside the screen', async ({ browser }) => {
  test.slow()
  for (const [width, height] of [
    [320, 568],
    [360, 560],
    [390, 664],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ] as const)
    for (const event of ['', 'live', 'none']) {
      const phone = width < 1000
      const context = await browser.newContext({
        viewport: { width, height },
        hasTouch: phone,
        isMobile: phone,
      })
      const page = await context.newPage()
      await page.goto(`/?quality=low&theme=night&freeze=1&chapter=c8&event=${event}`)
      await live(page)
      const name = `${width}x${height} ${event}`
      // Where the texts do not fit, the chapter becomes two normal sections (BUG-010).
      if (await chapter(page).evaluate((section) => section.hasAttribute('data-unpinned'))) {
        expect(height, name).toBeLessThan(600)
        await context.close()
        continue
      }
      for (const [i, at] of [0.1, 0.95].entries()) {
        await goTo(page, at)
        const [header, text, cup] = await page.evaluate((index) => {
          const parts = [
            document.querySelector('.site-bar')!,
            document.querySelectorAll('#c8 .event-text')[index]!,
            document.querySelector('.event-cup')!,
          ]
          return parts.map((part) => {
            const { top, bottom, left, right } = part.getBoundingClientRect()
            return { top, bottom, left, right }
          })
        }, i)
        // Beside the header there is room on wide screens.
        if (text!.right > header!.left && width < 1000)
          expect(text!.top, name).toBeGreaterThanOrEqual(header!.bottom - 1)
        expect(text!.bottom, name).toBeLessThanOrEqual(height)
        expect(text!.right, name).toBeLessThanOrEqual(width)
        if (i && width < height) expect(cup!.bottom, name).toBeLessThanOrEqual(text!.top)
      }
      await context.close()
    }
})

test('without 3D there are a still picture, the drawn bracket and the final numbers', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?theme=night')
  await page.waitForSelector('html[data-scroll="ready"]', { state: 'attached' })
  await chapter(page).evaluate((section) => section.scrollIntoView({ behavior: 'instant' }))
  await expect(page.locator('#c8 [data-bracket]')).toBeVisible()
  await page.locator('.event-cup').scrollIntoViewIfNeeded()
  await expect(page.locator('#c8 [data-still="loaded"]')).toBeVisible()
  await expect(page.locator('.prize-total')).toHaveText('$500')
})

test('very large type keeps the picture of the table and the trophy', async ({ page }) => {
  // Suspicion of the reviewer, 28 December 2026: without a pinned chapter the 3D scene is missing.
  await page.setViewportSize({ width: 390, height: 560 })
  await page.goto('/?quality=low&theme=night')
  await live(page)
  await page.addStyleTag({ content: 'html { font-size: 34px !important }' })
  await page.evaluate(() => dispatchEvent(new Event('resize')))
  await page.setViewportSize({ width: 392, height: 560 })
  for (const id of ['c7', 'c8']) {
    await expect(page.locator(`#${id}[data-unpinned]`)).toHaveCount(1)
    await page.locator(`#${id} picture`).scrollIntoViewIfNeeded()
    await expect(page.locator(`#${id} [data-still="loaded"]`)).toBeVisible()
  }
  // With normal type the 3D comes back.
  await page.addStyleTag({ content: 'html { font-size: 16px !important }' })
  await page.setViewportSize({ width: 390, height: 664 })
  for (const id of ['c7', 'c8']) {
    await expect(page.locator(`#${id}[data-unpinned]`)).toHaveCount(0)
    await expect(page.locator(`#${id} picture`)).toHaveCount(0)
  }
})

test('3D that arrives late stands in the same place as 3D that is there at once', async ({ browser }) => {
  test.slow()
  // Found on the published site: still pictures were on the page when it was measured, and the cup stood behind the text.
  const shot = async (address: string, width: number, height: number, late: boolean) => {
    const context = await browser.newContext({ viewport: { width, height } })
    const page = await context.newPage()
    if (late) {
      // The fonts come while the still pictures are shown, and then the page is measured again.
      await page.route('**/*.woff2', async (route) => {
        await new Promise((done) => setTimeout(done, 2800))
        await route.continue()
      })
      await page.route('**/_next/static/chunks/*.js', async (route) => {
        const response = await route.fetch()
        const body = await response.text()
        // Longer than the time after which the still pictures appear.
        if (body.includes('WebGLRenderer')) await new Promise((done) => setTimeout(done, 5000))
        await route.fulfill({ response, body })
      })
    }
    await page.goto(`/?quality=low&theme=night&freeze=1&${address}`)
    if (late) await expect(page.locator('[data-still="loaded"]').first()).toBeAttached()
    await live(page)
    await page.waitForTimeout(900)
    const picture = await sharp(await page.screenshot())
      .removeAlpha()
      .resize(96, 96, { fit: 'fill' })
      .raw()
      .toBuffer()
    await context.close()
    return picture
  }
  for (const address of ['chapter=c7&progress=0', 'chapter=c8&progress=1', 'chapter=c5&progress=0.05'])
    for (const [width, height] of [
      [390, 664],
      [1280, 800],
    ] as const) {
      const [soon, late] = await Promise.all([false, true].map((slow) => shot(address, width, height, slow)))
      const difference = soon!.reduce((sum, value, i) => sum + Math.abs(value - late![i]!), 0) / soon!.length
      expect.soft(difference, `${address} ${width}`).toBeLessThan(0.3)
    }
})
