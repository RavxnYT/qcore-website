import { expect, test } from '@playwright/test'

// A browser that cannot draw 3D at all (BUG-001).
test.use({ launchOptions: { args: ['--disable-webgl', '--disable-3d-apis'] } })
test.skip(({ isMobile }) => isMobile, 'the browser setting is the same for both sizes')

test('choosing High without WebGL keeps the page, on this and on the next pages', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-quality', 'off')
  await expect(page.locator('[data-still]')).toHaveCount(18)
  for (const level of ['high', 'low', 'auto']) {
    await page.getByRole('button', { name: 'Open menu' }).click()
    const menu = page.getByRole('dialog', { name: 'Menu' })
    await menu
      .getByRole('group', { name: '3D graphics' })
      .getByRole('button', { name: level, exact: true })
      .click()
    await expect(menu).toContainText('3D is not available on this device')
    await page.keyboard.press('Escape')
    await expect(page.locator('html')).toHaveAttribute('data-quality', 'off')
  }
  await page.evaluate(() => localStorage.setItem('qcore-graphics', 'high'))
  for (const path of ['/games', '/?quality=high', '/']) {
    await page.goto(path)
    await expect(page.locator('html')).toHaveAttribute('data-quality', 'off')
    await expect(page.locator('main h1')).toBeVisible()
    await expect(page.getByRole('contentinfo')).toBeVisible()
  }
  expect(errors).toEqual([])
})
