import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import './helpers'

// C7: The Break (plan section 7). Its trails become the bracket of C8.

const live = (page: Page) =>
  page.waitForSelector('html[data-stage="live"][data-scroll="ready"]', { state: 'attached' })
const goTo = async (page: Page, progress: number) => {
  await page.evaluate((value) => {
    const section = document.getElementById('c7')!
    const screen = document.getElementById('stage')!.offsetHeight
    scrollTo({ top: section.offsetTop + (section.offsetHeight - screen) * value, behavior: 'instant' })
  }, progress)
  await page.waitForTimeout(250)
}
/** The 3D picture alone. */
async function picture(page: Page) {
  await page.evaluate(() => document.body.classList.add('no-page'))
  const shot = await page.screenshot()
  await page.evaluate(() => document.body.classList.remove('no-page'))
  return sharp(shot).removeAlpha().raw().toBuffer()
}
const hidePage = (page: Page) =>
  page.addStyleTag({ content: '.no-page > *:not(#stage) { visibility: hidden !important }' })
const difference = (a: Buffer, b: Buffer) =>
  a.reduce((sum, value, i) => sum + Math.abs(value - b[i]!), 0) / a.length

test('scrolling back restores the rack exactly', async ({ page }) => {
  await page.goto('/?quality=low&theme=night&freeze=1&chapter=c7')
  await live(page)
  await hidePage(page)
  const places = [0, 0.25, 0.4, 0.6, 0.74, 1]
  const there: Buffer[] = []
  for (const at of places) {
    await goTo(page, at)
    there.push(await picture(page))
  }
  for (const [i, a] of there.entries())
    for (const b of there.slice(i + 1)) expect(difference(a, b)).toBeGreaterThan(2)
  for (const i of [4, 2, 0, 5, 3, 1, 0]) {
    await goTo(page, places[i]!)
    expect(difference(await picture(page), there[i]!), `progress ${places[i]}`).toBeLessThan(0.02)
  }
})

for (const theme of ['night', 'day'])
  test(`the lines of light land in the bracket of the tournament (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`/?quality=medium&freeze=1&chapter=c7&progress=1&theme=${theme}`)
    await live(page)
    const boxes = () =>
      page.evaluate(() =>
        ['c7', 'c8'].map((id) => {
          const { x, y, width, height } = document
            .querySelector(`[data-gl-anchor="${id}-bracket"]`)!
            .getBoundingClientRect()
          return { x, y, width, height }
        }),
      )
    const [light, drawn] = await boxes()
    expect(Math.abs(light!.x - drawn!.x)).toBeLessThan(1)
    expect(Math.abs(light!.width - drawn!.width)).toBeLessThan(1)
    expect(Math.abs(light!.height - drawn!.height)).toBeLessThan(1)
    await expect(page.locator('#c8')).toHaveAttribute('data-lines', 'wait')
    await expect(page.locator('#c8 [data-bracket]')).toBeHidden()
    const meet = (await page.evaluate(() => scrollY)) + drawn!.y - light!.y
    // Bright or dark pixels of the lines only, in the same place of the bracket before and after.
    const lines = async (y: number, moved: number) => {
      await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y)
      await page.waitForTimeout(300)
      const shot = await page.screenshot({
        clip: {
          x: light!.x,
          y: Math.round(light!.y) + moved,
          width: light!.width * 0.6,
          height: light!.height,
        },
      })
      return sharp(shot).removeAlpha().resize(48, 32, { fit: 'fill' }).raw().toBuffer()
    }
    const before = await lines(Math.floor(meet) - 1, 0)
    await expect(page.locator('#c8')).toHaveAttribute('data-lines', 'wait')
    const after = await lines(Math.floor(meet) + 2, -2)
    await expect(page.locator('#c8')).toHaveAttribute('data-lines', 'here')
    await expect(page.locator('#c8 [data-bracket]')).toBeVisible()
    expect(difference(before, after)).toBeLessThan(4)
    // And back again.
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), meet - 200)
    await expect(page.locator('#c8')).toHaveAttribute('data-lines', 'wait')
  })

test('the texts of the tournament never move over the waiting lines', async ({ page }) => {
  for (const width of [1024, 1280, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/?quality=low&theme=night&freeze=1&chapter=c8')
    await live(page)
    const [text, box] = await page.evaluate(() => {
      const range = document.createRange()
      range.selectNodeContents(document.querySelector('#c8 .event-now .event-text')!)
      const lines = document.querySelector('[data-gl-anchor="c8-bracket"]')!.getBoundingClientRect()
      return [Math.max(...[...range.getClientRects()].map(({ right }) => right)), lines.left]
    })
    expect(text, `${width} px`).toBeLessThan(box)
  }
})

test('on phones the bracket stands between header and text, and is not shown twice', async ({ browser }) => {
  for (const [width, height] of [
    [390, 664],
    [360, 560],
    [320, 568],
    [844, 390],
  ] as const) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true })
    const page = await context.newPage()
    await page.goto('/?quality=low&theme=day&freeze=1&chapter=c7&progress=0.96')
    await live(page)
    const [header, box, text] = await page.evaluate(() =>
      [
        document.querySelector('header')!,
        document.querySelector('[data-gl-anchor="c7-bracket"]')!,
        document.querySelector('.break-end h3')!,
      ].map((element) => {
        const { top, bottom, left, right } = element.getBoundingClientRect()
        return { top, bottom, left, right }
      }),
    )
    expect(box!.top, `${width}x${height}`).toBeGreaterThanOrEqual(header!.bottom)
    if (width < 600) expect(box!.bottom, `${width}x${height}`).toBeLessThanOrEqual(text!.top)
    else expect(text!.right, `${width}x${height}`).toBeLessThanOrEqual(box!.left)
    // The next chapter does not repeat it.
    await expect(page.locator('#c8[data-lines]')).toHaveCount(0)
    await expect(page.locator('#c8 [data-bracket]')).toBeHidden()
    await context.close()
  }
})

test('the Tab key leads to the link at the end of the chapter', async ({ page }) => {
  await page.goto('/?quality=low&theme=night&freeze=1&chapter=c7&progress=0')
  await live(page)
  await page.locator('#c7').getByRole('link', { name: 'See tournaments' }).focus()
  await expect(page.locator('#c7').getByRole('heading', { name: 'bracket' })).toBeInViewport()
  await expect
    .poll(() => page.locator('.break-end').evaluate((stop) => Number(getComputedStyle(stop).opacity)))
    .toBe(1)
})

test('without 3D a picture of the table stands beside the text', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [width, height] of [
    [1440, 900],
    [390, 664],
  ] as const) {
    await page.setViewportSize({ width, height })
    await page.goto('/?theme=night')
    await page.waitForSelector('html[data-scroll="ready"]', { state: 'attached' })
    await page.locator('#c7').evaluate((section) => section.scrollIntoView({ behavior: 'instant' }))
    const still = page.locator('#c7 [data-still="loaded"]')
    await expect(still).toBeVisible()
    const [image, text] = [(await still.boundingBox())!, (await page.locator('#break-title').boundingBox())!]
    expect(image.x).toBeGreaterThanOrEqual(0)
    expect(image.x + image.width).toBeLessThanOrEqual(width)
    if (width > 1000) expect(text.x + text.width).toBeLessThanOrEqual(image.x)
    else expect(image.y + image.height).toBeLessThanOrEqual(text.y)
    // The drawn bracket follows in the next chapter, so the second text is left out.
    await expect(page.locator('.break-end')).toBeHidden()
    await expect(page.locator('#c8 [data-bracket]')).toBeVisible()
  }
})
