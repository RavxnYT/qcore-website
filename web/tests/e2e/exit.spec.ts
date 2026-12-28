import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import './helpers'

// C11: The Exit (plan section 7, F16 and F23).

const live = (page: Page) =>
  page.waitForSelector('html[data-stage="live"][data-scroll="ready"]', { state: 'attached' })
const goTo = async (page: Page, id: string, progress: number) => {
  await page.evaluate(
    ([chapter, value]) => {
      const section = document.getElementById(chapter)!
      const screen = document.getElementById('stage')!.offsetHeight
      scrollTo({ top: section.offsetTop + (section.offsetHeight - screen) * value, behavior: 'instant' })
    },
    [id, progress] as const,
  )
  await page.waitForTimeout(300)
}
/** The 3D picture alone. */
async function picture(page: Page) {
  await page.evaluate(() => document.body.classList.add('no-page'))
  const shot = await page.screenshot()
  await page.evaluate(() => document.body.classList.remove('no-page'))
  return sharp(shot).removeAlpha().resize(96, 64, { fit: 'fill' }).raw().toBuffer()
}
const hidePage = (page: Page) =>
  page.addStyleTag({ content: '.no-page > *:not(#stage) { visibility: hidden !important }' })
const difference = (a: Buffer, b: Buffer) =>
  a.reduce((sum, value, i) => sum + Math.abs(value - b[i]!), 0) / a.length
/** Average red, green and blue. */
const colour = (image: Buffer) =>
  [0, 1, 2].map(
    (c) => image.reduce((sum, value, i) => sum + (i % 3 === c ? value : 0), 0) / (image.length / 3),
  )

test('the flight through the Q gives the same pictures forwards and backwards', async ({ page }) => {
  await page.goto('/?quality=low&theme=night&freeze=1&chapter=c11')
  await live(page)
  await hidePage(page)
  const places = [0, 0.14, 0.38, 0.46, 0.52, 0.6, 1]
  const there: Buffer[] = []
  for (const at of places) {
    await goTo(page, 'c11', at)
    there.push(await picture(page))
  }
  for (const [i, a] of there.entries()) {
    // Never a dark screen on the way.
    expect(Math.max(...a), `progress ${places[i]}`).toBeGreaterThan(90)
    for (const b of there.slice(i + 1)) expect(difference(a, b)).toBeGreaterThan(0.8)
  }
  for (const i of [5, 2, 6, 3, 1, 4, 0]) {
    await goTo(page, 'c11', places[i]!)
    expect(difference(await picture(page), there[i]!), `progress ${places[i]}`).toBeLessThan(0.05)
  }
})

test('the desk at the end has the light colour that the visitor chose', async ({ page }) => {
  await page.goto('/?quality=low&theme=night&freeze=1&chapter=c11&progress=1')
  await live(page)
  await hidePage(page)
  const [red, green, blue] = colour(await picture(page))
  expect(green).toBeGreaterThan(blue! * 1.3)
  expect(green).toBeGreaterThan(red! * 1.1)
  // The strip at the upper edge of the footer.
  const strip = page.getByRole('contentinfo').getByLabel('Light colour')
  await strip.fill('300')
  await page.waitForTimeout(400)
  const violet = colour(await picture(page))
  expect(violet[2]).toBeGreaterThan(violet[1]! * 1.03)
  await strip.fill('25')
  await page.waitForTimeout(400)
  const orange = colour(await picture(page))
  expect(orange[0]).toBeGreaterThan(orange[1]! * 1.15)
})

for (const quality of ['low', 'medium'])
  test(`the flight leaves the camera of the other chapters alone (${quality})`, async ({ page }) => {
    await page.goto(`/?quality=${quality}&theme=night&freeze=1&chapter=c1&progress=0`)
    await live(page)
    await hidePage(page)
    await page.waitForTimeout(800)
    const places = [
      ['c1', 0],
      ['c1', 0.6],
      ['c5', 0.05],
      ['c8', 1],
    ] as const
    const before: Buffer[] = []
    for (const [id, at] of places) {
      await goTo(page, id, at)
      await page.waitForTimeout(1500)
      before.push(await picture(page))
    }
    for (const [i, [id, at]] of places.entries()) {
      await goTo(page, 'c11', 0.5)
      await page.waitForTimeout(900)
      await goTo(page, id, at)
      await page.waitForTimeout(1500)
      expect(difference(await picture(page), before[i]!), `${id} ${at}`).toBeLessThan(0.3)
    }
  })

test('texts keep clear of the header, the sign and the monitor', async ({ browser }) => {
  test.slow()
  for (const [width, height] of [
    [320, 568],
    [360, 560],
    [390, 664],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ] as const) {
    const phone = width < 1000
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: phone,
      isMobile: phone,
    })
    const page = await context.newPage()
    await page.goto('/?quality=low&theme=night&freeze=1&chapter=c11')
    await live(page)
    const name = `${width}x${height}`
    await expect(page.locator('#c11[data-unpinned]'), name).toHaveCount(0)
    for (const [i, box] of ['exit-mark', 'exit-desk'].entries()) {
      await goTo(page, 'c11', i)
      const [header, text, object] = await page.evaluate(
        ([index, anchor]) =>
          [
            document.querySelector('.site-bar')!,
            document.querySelectorAll('#c11 .wrap > .grid')[index]!,
            document.querySelector(`[data-gl-anchor="${anchor}"]`)!,
          ].map((element) => {
            const { top, bottom, left, right } = element.getBoundingClientRect()
            return { top, bottom, left, right }
          }),
        [i, box] as const,
      )
      expect(text!.bottom, name).toBeLessThanOrEqual(height)
      if (width < 1000) expect(text!.top, name).toBeGreaterThanOrEqual(header!.bottom - 1)
      if (width < height) expect(text!.top, `${name} ${box}`).toBeGreaterThanOrEqual(object!.bottom - 1)
      else expect(text!.right, `${name} ${box}`).toBeLessThanOrEqual(object!.left + width * 0.06)
    }
    await context.close()
  }
})

test('without 3D the chapter is the picture of the desk with its text', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?theme=night')
  await page.waitForSelector('html[data-scroll="ready"]', { state: 'attached' })
  await page.locator('#c11').evaluate((section) => section.scrollIntoView({ behavior: 'instant' }))
  await expect(page.locator('#c11 [data-still="loaded"]')).toBeVisible()
  await expect(page.getByText('One last door')).toBeHidden()
  await expect(page.getByRole('heading', { name: 'See you inside' })).toBeInViewport()
  await expect(page.locator('#c11').getByRole('link', { name: 'Book a station' })).toBeVisible()
})
