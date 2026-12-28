import { expect, test, type Page } from '@playwright/test'
import './helpers'

type Times = { on?: number; done?: number; steps: number[] }
declare global {
  interface Window {
    __boot: Times
  }
}
/** Writes down when the loading drawing starts, moves and ends. */
const watch = (page: Page) =>
  page.addInitScript(() => {
    window.__boot = { steps: [] }
    new MutationObserver(() => {
      const root = document.documentElement
      if (!root) return
      if (root.dataset.boot === 'on') window.__boot.on ??= performance.now()
      if (root.dataset.boot === 'done') window.__boot.done ??= performance.now()
      const step = Number(root.style.getPropertyValue('--boot'))
      if (step && window.__boot.steps.at(-1) !== step) window.__boot.steps.push(step)
    }).observe(document, { attributes: true, subtree: true, childList: true })
  })
const duration = async (page: Page) => {
  await page.waitForFunction(() => window.__boot.done !== undefined, null, { timeout: 8000 })
  const { on, done } = await page.evaluate(() => window.__boot)
  return done! - on!
}

test.describe('loading drawing', () => {
  test('follows the real loading steps and hands over to the 3D logo', async ({ page }) => {
    // The files are in the browser cache, like on a fast connection.
    await page.goto('/pricing?quality=low')
    await page.waitForSelector('html[data-stage="live"]', { state: 'attached' })
    await page.evaluate(() => sessionStorage.clear()) // as if it were the first visit
    await watch(page)
    await page.goto('/?quality=low&theme=night')
    // Text and buttons are there from the first moment.
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('#c1').getByRole('link', { name: 'Book a station' })).toBeVisible()
    // The picture is finished by a CSS animation, which also runs while the scripts are busy.
    const animationEnd = await page.evaluate(() =>
      Math.max(
        0,
        ...document
          .querySelector('[data-fill]')!
          .getAnimations()
          .map((a) => Number(a.effect!.getComputedTiming().endTime)),
      ),
    )
    expect(animationEnd).toBeLessThanOrEqual(1800)
    const lasted = await duration(page)
    await page.waitForSelector('html[data-stage="live"]', { state: 'attached' })
    const { steps } = await page.evaluate(() => window.__boot)
    expect(steps).toEqual([...steps].sort((a, b) => a - b))
    expect(steps[0]).toBeLessThan(0.1)
    // Ended by the engine and not by the time limit: then every step was really reached.
    if (lasted < 1400) expect(steps).toEqual(expect.arrayContaining([0.25, 0.55, 0.85, 1]))
    expect(steps.length).toBeGreaterThan(1)
    // When the 3D logo appears, its scenes are really there.
    expect(await page.evaluate(() => window.__qcore.scenes().mounted)).toEqual(['c1', 'c2'])
  })

  test('ends after 1.8 seconds when the 3D files never arrive', async ({ page }) => {
    await watch(page)
    let held = 0
    await page.route('**/_next/static/chunks/**', async (route) => {
      try {
        const response = await route.fetch()
        const body = await response.text()
        if (body.includes('WebGLRenderer')) return void held++ // never answers
        await route.fulfill({ response, body })
      } catch {
        // The test is already over.
      }
    })
    await page.goto('/?quality=low', { waitUntil: 'commit' })
    expect(await duration(page)).toBeLessThan(1900)
    await expect.poll(() => held).toBeGreaterThan(0)
    // Progress is real: without the engine it does not pretend to be nearly finished.
    expect(Math.max(...(await page.evaluate(() => window.__boot.steps)))).toBeLessThan(0.5)
    await expect(page.locator('[data-fill]')).toHaveCSS('opacity', '1')
    await expect(page.locator('html')).not.toHaveAttribute('data-stage', 'live')
  })

  test('ends even when the whole app fails to load', async ({ page }) => {
    await watch(page)
    await page.route('**/_next/static/chunks/**/*.js', (route) => route.abort())
    await page.goto('/')
    expect(await duration(page)).toBeLessThan(1900)
    await expect(page.locator('[data-fill]')).toHaveCSS('opacity', '1')
  })

  test('is shown once per session, and never on other pages', async ({ page }) => {
    await page.goto('/pricing?quality=low')
    expect(await page.evaluate(() => document.documentElement.dataset.boot)).toBeUndefined()
    await page.goto('/?quality=low')
    await page.waitForSelector('html[data-stage="live"]', { state: 'attached' })
    await page.reload()
    expect(await page.evaluate(() => document.documentElement.dataset.boot)).toBeUndefined()
  })
})
