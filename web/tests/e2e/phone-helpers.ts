import { expect, type Browser, type Page } from '@playwright/test'

// Phones as they really are: much lower than the size in their data sheet, because the browser needs room too, and
// with an address bar that comes and goes while scrolling.

/** Width, height without the browser bars, and height of the bar that slides away. */
export const PHONES = [
  ['small Android', 360, 560, 80],
  ['iPhone SE', 375, 553, 75],
  ['iPhone', 390, 664, 85],
  ['large Android', 412, 730, 60],
] as const

/** The page on such a phone, with the 3D version running. The address bar has slid away. */
export const openPhone = async (
  browser: Browser,
  width: number,
  height: number,
  bar: number,
  query: string,
) => {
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
export const goTo = (page: Page, id: string, progress: number) =>
  page.evaluate(
    ([chapter, value]) => {
      const section = document.getElementById(chapter)!
      const screen = section.querySelector<HTMLElement>('[data-pinned-screen]')!.offsetHeight
      scrollTo({ top: section.offsetTop + (section.offsetHeight - screen) * value, behavior: 'instant' })
    },
    [id, progress] as const,
  )
