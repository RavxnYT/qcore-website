import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const PAGES = [
  '/',
  '/branches',
  '/branches/tabarja',
  '/branches/zouk',
  '/games',
  '/pricing',
  '/tournaments',
  '/book',
  '/privacy',
  '/terms',
]

// These tests are about the page. The 3D engine has its own file, engine.spec.ts.
test.beforeEach(({ page }) => page.addInitScript(() => localStorage.setItem('qcore-graphics', 'off')))

/** Opens a page and waits until it reacts to clicks and keys. */
async function open(page: Page, path: string) {
  await page.goto(path)
  await expect(page.locator('html')).toHaveAttribute('data-ready', 'true')
}

for (const path of PAGES) {
  test(`${path} is healthy`, async ({ page }) => {
    const problems: string[] = []
    page.on('console', (message) => message.type() === 'error' && problems.push(message.text()))
    page.on('pageerror', (error) => problems.push(error.message))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const response = await page.goto(path)
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
    await page.waitForLoadState('networkidle')

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow, 'sideways scrolling').toBeLessThanOrEqual(0)

    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([])
    expect(problems).toEqual([])
  })
}

test('nothing is cut off on the smallest phones', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const tooWide: string[] = []
  for (const path of PAGES) {
    await page.goto(path)
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (extra > 0) tooWide.push(`${path} +${extra}px`)
  }
  expect(tooWide).toEqual([])
})

test('every internal link works', async ({ page, request }) => {
  const seen = new Set<string>()
  for (const path of PAGES) {
    await page.goto(path)
    for (const href of await page
      .locator('a[href^="/"]')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href')!)))
      seen.add(href)
  }
  const broken = (
    await Promise.all([...seen].map(async (href) => ({ href, status: (await request.get(href)).status() })))
  ).filter((r) => r.status !== 200)
  expect(broken).toEqual([])
})

test('unknown pages show the 404 with a way home', async ({ page }) => {
  expect((await page.goto('/does-not-exist'))?.status()).toBe(404)
  await page.getByRole('link', { name: 'Back to home' }).click()
  await expect(page).toHaveURL('/')
})

test('no demo fact appears anywhere without its Demo label', async ({ page }) => {
  // BUG-002 to BUG-005: hours, unconfirmed phones and addresses, and prices.
  const found: string[] = []
  for (const path of [...PAGES, '/branches/kfarhabab', '/branches/aqua']) {
    await open(page, path)
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page.waitForTimeout(200)
    const unlabelled = await page.evaluate(() => {
      const facts = [
        /Open until|Open 24 hours|Opens (at|tomorrow|\w+day)|\d of \d open now|All branches are closed/,
        /^\$[\d,.]+/,
        /^(Call )?7[06] 851 565$/,
        /Kfarhabab, Keserwan|Main Road, Zouk Mosbeh/,
      ]
      const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      const missing: string[] = []
      while (texts.nextNode()) {
        const text = texts.currentNode.textContent!.trim()
        const holder = texts.currentNode.parentElement!
        if (holder.closest('script, style, noscript') || !facts.some((fact) => fact.test(text))) continue
        // The label has to be right there: in the same line, card or row.
        let near: Element | null = holder
        for (let i = 0; i < 3 && near && !/demo/i.test(near.textContent!); i++) near = near.parentElement
        if (!near || !/demo/i.test(near.textContent!)) missing.push(text.slice(0, 50))
      }
      return missing
    })
    found.push(...unlabelled.map((text) => `${path}: ${text}`))
  }
  expect(found).toEqual([])
})

test('the lab page is not public', async ({ request }) => {
  expect((await request.get('/dev/lab')).status()).toBe(404)
})

test('all four branches have WhatsApp and directions', async ({ page }) => {
  await page.goto('/branches')
  for (const name of ['Qcore Tabarja', 'Qcore Aqua', 'Qcore Kfarhabab', 'Qcore Zouk']) {
    await expect(page.getByRole('link', { name: `WhatsApp ${name}` })).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/961\d{8}\?text=/,
    )
    await expect(page.getByRole('link', { name: `Directions to ${name}` })).toHaveAttribute(
      'href',
      /google\.com\/maps/,
    )
  }
})

test('social buttons say the link is coming', async ({ page }) => {
  await open(page, '/')
  for (const name of ['Instagram', 'TikTok', 'Facebook', 'Discord', 'YouTube']) {
    await page.getByRole('button', { name: `Qcore on ${name}, coming soon` }).click()
    await expect(
      page.getByRole('status').filter({ hasText: `Our ${name} link is coming soon.` }),
    ).toBeVisible()
  }
})

test('the site is always dark, also at noon and for visitors who once chose the light version', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.clock.setFixedTime(new Date('2026-07-01T09:00:00Z'))
  await page.addInitScript(() => localStorage.setItem('qcore-theme', 'day'))
  await open(page, '/pricing')
  const [bg, scheme] = await page.evaluate(() => [
    getComputedStyle(document.documentElement).getPropertyValue('--bg'),
    getComputedStyle(document.documentElement).colorScheme,
  ])
  expect([bg, scheme]).toEqual(['#060a07', 'dark'])
  // No switch, neither in the footer nor in the menu.
  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(page.getByRole('group', { name: '3D graphics' })).toBeVisible()
  await expect(page.getByRole('button', { name: /^(day|night|light|dark)$/i })).toHaveCount(0)
})

test('the light colour survives a reload without a flash', async ({ page }) => {
  await open(page, '/')
  const footer = page.getByRole('contentinfo')
  await footer.getByLabel('Light colour').fill('300')
  await page.addInitScript(() => {
    // Records the colour at the moment the body first exists, which is before the first paint.
    new MutationObserver((_, observer) => {
      if (!document.body) return
      observer.disconnect()
      Object.assign(window, { firstColour: document.documentElement.style.getPropertyValue('--accent') })
    }).observe(document, { childList: true, subtree: true })
  })
  const colour = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--accent'))
  const chosen = await colour()
  expect(chosen).not.toBe('#38fc38')
  await page.reload()
  expect(await page.evaluate(() => (window as unknown as { firstColour: string }).firstColour)).toBe(chosen)
  await footer.getByRole('button', { name: 'Reset to Qcore green' }).click()
  expect(await colour()).toBe('#38fc38')
})

test('the menu opens, moves to a page and closes', async ({ page }) => {
  await open(page, '/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  const menu = page.getByRole('dialog', { name: 'Menu' })
  await expect(menu).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await page.getByRole('button', { name: 'Open menu' }).click()
  await menu.getByRole('link', { name: 'Pricing' }).click()
  await expect(page).toHaveURL('/pricing')
  await expect(menu).toBeHidden()
})

test('Book stays inside the header after scrolling', async ({ page }) => {
  await open(page, '/')
  await page.evaluate(() => scrollTo(0, 1200))
  await expect(page.locator('.site-bar')).toHaveAttribute('data-compact', 'true')
  await page.waitForTimeout(700)
  const bar = (await page.locator('.site-bar').boundingBox())!
  for (const item of [
    page.locator('.site-bar').getByRole('link', { name: 'Book' }),
    page.getByRole('button', { name: 'Open menu' }),
  ]) {
    const box = (await item.boundingBox())!
    expect(box.x + box.width).toBeLessThanOrEqual(bar.x + bar.width)
  }
})

test.describe('mouse and keyboard extras', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only')

  test('holding Q opens the wheel and releasing goes to the aimed page', async ({ page }) => {
    await open(page, '/')
    await page.waitForSelector('html[data-extras]', { state: 'attached' })
    await page.keyboard.down('q')
    await expect(page.getByTestId('quick-wheel')).toBeVisible()
    await page.mouse.move(720, 700) // straight down is Tournaments
    await page.keyboard.up('q')
    await expect(page).toHaveURL('/tournaments')
  })
  test('Escape cancels the wheel, and a quick tap does nothing', async ({ page }) => {
    await open(page, '/')
    await page.waitForSelector('html[data-extras]', { state: 'attached' })
    await page.keyboard.down('q')
    await expect(page.getByTestId('quick-wheel')).toBeVisible()
    await page.mouse.move(720, 700)
    await page.keyboard.press('Escape')
    await page.keyboard.up('q')
    await page.keyboard.press('q')
    await expect(page.getByTestId('quick-wheel')).toBeHidden()
    await expect(page).toHaveURL('/')
  })
  test('the crosshair is off with reduced motion', async ({ page }) => {
    await open(page, '/')
    await page.waitForSelector('html[data-extras]', { state: 'attached' })
    await page.mouse.move(400, 400)
    await expect(page.locator('html')).toHaveAttribute('data-crosshair', 'on')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('html')).not.toHaveAttribute('data-crosshair', 'on')
  })
})

test('the main content works without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('link', { name: 'WhatsApp Qcore Tabarja' })).toBeVisible()
  await expect(page.locator('#c1').getByRole('link', { name: 'Book a station' })).toBeVisible()
  // The chapter is not stretched, because nothing would happen while scrolling through it.
  expect(await page.locator('#c1').boundingBox()).toMatchObject({ height: page.viewportSize()!.height })
  await context.close()
})

test('the footer is short, and the settings open in a small window', async ({ page }) => {
  await open(page, '/pricing')
  const footer = page.getByRole('contentinfo')
  const { width, height } = page.viewportSize()!
  // It used to be 0.9 screens on computers and more than two on phones.
  expect((await footer.boundingBox())!.height).toBeLessThan(width > 1000 ? height * 0.45 : 780)
  await expect(footer.getByRole('list', { name: 'Branches' }).getByRole('listitem')).toHaveCount(4)
  const window = page.getByRole('dialog', { name: 'Display settings' })
  await expect(window).toBeHidden()
  await footer.getByRole('button', { name: 'Display settings' }).click()
  await expect(window).toBeInViewport({ ratio: 1 })
  await window.getByRole('button', { name: 'wave' }).click()
  await expect(window.getByRole('button', { name: 'wave' })).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await expect(window).toBeHidden()
  await footer.getByRole('button', { name: 'Reset to Qcore green' }).click()
  await footer.getByRole('button', { name: 'Display settings' }).click()
  await expect(window.getByRole('button', { name: 'static' })).toHaveAttribute('aria-pressed', 'true')
  await window.getByRole('button', { name: 'Done' }).click()
  await expect(window).toBeHidden()
})
