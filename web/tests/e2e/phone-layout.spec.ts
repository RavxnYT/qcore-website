import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import './helpers'
import { goTo, openPhone, PHONES } from './phone-helpers'

/** As if the address bar were still there. Otherwise it has slid away, as it does while a visitor scrolls down. */
const showBar = (page: Page, there: boolean) =>
  page.evaluate((bar) => {
    if (bar) document.documentElement.style.setProperty('--bar-gone', '0px')
    else document.documentElement.style.removeProperty('--bar-gone')
  }, there)

for (const [name, width, height, bar] of PHONES)
  test(`texts stand at the lower edge, clear of the address bar and the header (${name})`, async ({
    browser,
  }) => {
    const page = await openPhone(browser, width, height, bar, 'theme=night&freeze=1')
    // The canvas has the full height, so it never has to change its size.
    expect(await page.locator('canvas').evaluate((canvas) => canvas.clientHeight)).toBe(height + bar)
    for (const [id, progress, texts] of [
      ['c1', 0, ['#c1 h1', '#c1 .btn', '#c1 .hero-text > :last-child']],
      ['c2', 0.32, ['#c2 [data-stop]:nth-of-type(2) h3', '#c2 [data-stop]:nth-of-type(2) .btn-link']],
      ['c3', 0.1, ['#c3 [data-lead] h3', '#c3 [data-lead] p']],
      ['c3', 0.47, ['#c3 [data-lead] + [data-stop] h3', '#c3 [data-lead] + [data-stop] .btn-link']],
      ['c4', 0.05, ['#branch-tabarja h3', '#branch-tabarja .btn']],
      ['c5', 0.05, ['#c5 h2', '#c5 h2 ~ p']],
      ['c5', 1, ['#c5 .rig-end h3', '#c5 .rig-end .btn']],
      ['c7', 0.95, ['#c7 .break-text h3', '#c7 .break-text .btn-link']],
      ['c8', 0.05, ['#c8 .event-name >> nth=0', '#c8 .event-foot .btn', '#c8 .event-foot .btn-link']],
      ['c8', 0.95, ['#c8 .prize-text h3', '#c8 .prize-text .btn']],
      ['c11', 1, ['#c11 .exit-last h2', '#c11 .exit-last .btn', '#c11 .exit-last > :last-child']],
    ] as const) {
      await expect(page.locator(`#${id}`)).not.toHaveAttribute('data-unpinned')
      await goTo(page, id, progress)
      for (const there of [true, false]) {
        await showBar(page, there)
        await page.waitForTimeout(150)
        const top = await page.evaluate(() => {
          const box = document.querySelector('.site-bar')!.getBoundingClientRect()
          return box.bottom
        })
        const edge = there ? height : height + bar
        let lowest = 0
        for (const selector of texts)
          for (const element of await page.locator(selector).all()) {
            if (!(await element.isVisible())) continue
            const box = (await element.boundingBox())!
            const label = `${id} ${progress} ${there ? 'with' : 'without'} bar ${selector} ${JSON.stringify(box)}`
            expect(box.y, label).toBeGreaterThan(top - 1)
            expect(box.y + box.height, label).toBeLessThanOrEqual(edge + 1)
            expect(box.x, label).toBeGreaterThanOrEqual(0)
            expect(box.x + box.width, label).toBeLessThanOrEqual(width)
            lowest = Math.max(lowest, box.y + box.height)
          }
        // No text floats in the middle of the picture any more.
        expect(edge - lowest, `${id} ${progress}: room below the text`).toBeLessThan(75)
      }
    }
    await page.context().close()
  })

/** Middle of everything on the canvas that is much brighter than the background, in pixels of the page. */
async function middleOfShape(page: Page, width: number, from: number, to: number) {
  await page.evaluate(() => document.body.classList.add('no-text'))
  const shot = await page.screenshot({ clip: { x: 0, y: from, width, height: to - from } })
  await page.evaluate(() => document.body.classList.remove('no-text'))
  const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const [columns, rows]: [number[], number[]] = [[], []]
  for (let i = 0; i < data.length; i += info.channels)
    if (Math.max(data[i]!, data[i + 1]!) > 175) {
      const pixel = i / info.channels
      columns.push(pixel % info.width)
      rows.push(Math.floor(pixel / info.width))
    }
  const middle = (all: number[]) => {
    all.sort((a, b) => a - b)
    // A few loose particles must not count.
    return (all[Math.floor(all.length * 0.01)]! + all[Math.floor(all.length * 0.99)]!) / 2
  }
  return { count: columns.length, x: middle(columns), y: from + middle(rows) }
}

for (const [name, width, height, bar] of PHONES)
  test(`logo, ball and crosshair stand in the middle (${name})`, async ({ browser }) => {
    const page = await openPhone(browser, width, height, bar, 'theme=night&freeze=1')
    await page.addStyleTag({ content: '.no-text :is(#page, header, .hud) { visibility: hidden !important }' })
    // Touching the screen is not pointing at something. It once pushed the crosshair to the side.
    await page.evaluate((x) => {
      for (const type of ['pointerdown', 'pointermove', 'pointerup'])
        document.body.dispatchEvent(
          new PointerEvent(type, { pointerType: 'touch', clientX: x, clientY: 500, bubbles: true }),
        )
    }, width - 20)
    for (const [what, progress, text] of [
      ['Q', 0.1, '#c3 [data-lead] h3'],
      ['crosshair', 0.92, '#c3 [data-stop]:last-child h3'],
    ] as const) {
      await goTo(page, 'c3', progress)
      for (const there of [true, false]) {
        await showBar(page, there)
        await page.waitForTimeout(600)
        const header = await page
          .locator('.site-bar')
          .evaluate((element) => element.getBoundingClientRect().bottom)
        const title = (await page.locator(text).boundingBox())!
        const shape = await middleOfShape(page, width, Math.ceil(header), Math.floor(title.y))
        expect(shape.count, what).toBeGreaterThan(500)
        expect(Math.abs(shape.x - width / 2), `${what}: from the middle to the side`).toBeLessThan(4)
        if (there) continue
        // Between header and text. The texts of the chapter have different heights, so not to the pixel.
        const middle = (header + title.y) / 2
        expect(Math.abs(shape.y - middle), `${what}: from the middle up or down`).toBeLessThan(height * 0.06)
      }
    }
    // The places that the page keeps free for every other object.
    for (const [id, progress, room] of [
      ['c1', 0, '[data-gl-anchor="hero-mark"]'],
      ['c3', 0.47, '[data-gl-anchor="c3-shape"]'],
      ['c8', 0.95, '[data-gl-anchor="c8-trophy"]'],
    ] as const) {
      await goTo(page, id, progress)
      const box = (await page.locator(room).first().boundingBox())!
      expect(Math.abs(box.x + box.width / 2 - width / 2), `${id}: place of the object`).toBeLessThan(1.5)
    }
    await page.context().close()
  })
