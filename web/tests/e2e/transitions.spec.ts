import { expect, test, type Page } from '@playwright/test'
import { pageVisible } from './helpers'

// Without 3D, so many of these can run at once. The shapes are the same, only the light on their edge is missing.
test.describe('page transitions', () => {
  test.skip(({ isMobile }) => isMobile, 'needs the desktop navigation')
  test.beforeEach(({ page }) => page.addInitScript(() => localStorage.setItem('qcore-graphics', 'off')))
  const ready = (page: Page) =>
    page.waitForSelector('html[data-ready][data-scroll="ready"]', { state: 'attached' })
  const settled = pageVisible
  const nav = (page: Page, name: string) =>
    page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name })

  test('link, back and forward keep scroll position and keyboard focus right', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    const link = page.getByRole('link', { name: 'View branch Tabarja' })
    await link.scrollIntoViewIfNeeded()
    // Smooth scrolling has to come to rest, then this is the position Back must return to.
    let left = -1
    await expect
      .poll(async () => {
        const before = left
        left = await page.evaluate(() => scrollY)
        return left === before
      })
      .toBe(true)
    expect(left).toBeGreaterThan(500)
    await link.click()
    await expect(page).toHaveURL('/branches/tabarja')
    await settled(page)
    expect(await page.evaluate(() => scrollY)).toBe(0)
    await expect(page.locator('main h1')).toBeFocused()
    await page.goBack()
    await expect(page).toHaveURL('/')
    await settled(page)
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(left)
    await page.goForward()
    await expect(page).toHaveURL('/branches/tabarja')
    await settled(page)
  })

  test('opening in a new tab leaves this page alone', async ({ page, context }) => {
    await page.goto('/')
    await ready(page)
    const [tab] = await Promise.all([
      context.waitForEvent('page'),
      nav(page, 'Pricing').click({ modifiers: ['ControlOrMeta'] }),
    ])
    await expect(tab).toHaveURL('/pricing')
    await expect(page).toHaveURL('/')
    await settled(page)
  })

  test('a slow page shows Loading, then opens', async ({ page }) => {
    await page.route(/\/pricing.*_rsc/, async (route) => {
      await new Promise((done) => setTimeout(done, 3500))
      await route.continue().catch(() => {})
    })
    await page.goto('/')
    await ready(page)
    await nav(page, 'Pricing').click()
    await expect(page.getByText('Loading', { exact: true })).toBeVisible()
    await expect(page).toHaveURL('/pricing', { timeout: 10_000 })
    await settled(page)
    await expect(page.getByText('Loading', { exact: true })).toBeHidden()
  })

  test('a page that never answers brings the old page back', async ({ page }) => {
    await page.route(/\/pricing.*_rsc/, () => {})
    await page.goto('/')
    await ready(page)
    await nav(page, 'Pricing').click()
    await expect(page.getByText('That page is taking too long.')).toBeVisible({ timeout: 12_000 })
    await settled(page)
    await expect(page.locator('main h1')).toBeVisible()
    await nav(page, 'Games').click()
    await expect(page).toHaveURL('/games')
  })

  test('offline keeps the page and says why', async ({ page, context }) => {
    await page.goto('/')
    await ready(page)
    await context.setOffline(true)
    await nav(page, 'Games').click()
    await expect(page.getByText('You are offline.')).toBeVisible()
    await settled(page)
  })

  test('clicking a second link during the transition goes to the second page', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    await page.evaluate(() => {
      const link = (href: string) =>
        document.querySelector<HTMLAnchorElement>(`.bar-links a[href="${href}"]`)!
      link('/pricing').click()
      setTimeout(() => link('/games').click(), 120)
    })
    await expect(page).toHaveURL('/games')
    await settled(page)
  })

  test('the page comes back even if the browser stops animating', async ({ page }) => {
    await page.goto('/')
    await ready(page)
    await page.evaluate(() => (window.requestAnimationFrame = () => 0))
    await nav(page, 'Pricing').click()
    await expect(page).toHaveURL('/pricing')
    await settled(page)
  })

  test('with 3D switched off the page has its final length from the start', async ({ page }) => {
    await page.goto('/', { waitUntil: 'commit' })
    await page.waitForSelector('#c4')
    const first = await page.evaluate(() => document.getElementById('c4')!.offsetTop)
    await ready(page)
    await page.waitForTimeout(2500)
    const later = await page.evaluate(() => document.getElementById('c4')!.offsetTop)
    // Loading the web font may move lines a little, but whole screens must not disappear.
    expect(Math.abs(later - first)).toBeLessThan(150)
  })
})
