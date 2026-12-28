import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import { pageVisible } from './helpers'

const live = (page: Page) =>
  page.waitForSelector('html[data-stage="live"][data-scroll="ready"]', { state: 'attached' })
const frozen = (extra = '') => `/?freeze=1&quality=high&theme=night${extra}`
async function open(page: Page, url: string) {
  await page.goto(url)
  await live(page)
}
async function pixels(buffer: Buffer) {
  const { data, info } = await sharp(buffer).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height }
}
const difference = async (a: Buffer, b: Buffer) => {
  const [one, two] = await Promise.all([pixels(a), pixels(b)])
  let sum = 0
  for (let i = 0; i < one.data.length; i++) sum += Math.abs(one.data[i]! - two.data[i]!)
  return sum / one.data.length
}

/** Chapter and progress of every text that stands on a 3D scene. */
const TEXT_PLACES = {
  hero: [['c1', 0]],
  entrance: [
    ['c2', 0],
    ['c2', 0.025],
  ],
  halls: [
    ['c2', 0.32],
    ['c2', 0.72],
  ],
  shapes: [
    ['c3', 0.47],
    ['c3', 0.92],
  ],
  // The middle of every rest, see scenes/cards/timeline.ts.
  cardsOne: [
    ['c4', 0.05],
    ['c4', 0.35],
  ],
  cardsTwo: [
    ['c4', 0.65],
    ['c4', 0.95],
  ],
  // The middle of the rest at each game, see scenes/arena/timeline.ts.
  arenaOne: [
    ['c6', 0.0556],
    ['c6', 0.2778],
    ['c6', 0.5],
  ],
  arenaTwo: [
    ['c6', 0.7222],
    ['c6', 0.9444],
  ],
  rig: [
    ['c5', 0.05],
    ['c5', 0.67],
    ['c5', 1],
  ],
  break: [
    ['c7', 0],
    ['c7', 0.95],
  ],
  tournament: [
    ['c8', 0.1],
    ['c8', 0.95],
  ],
  exit: [
    ['c11', 0.1],
    ['c11', 1],
  ],
} as const

test.describe('3D engine', () => {
  test('one canvas stays alive while pages change', async ({ page }) => {
    await open(page, '/?quality=medium')
    await page.evaluate(() => void Object.assign(document.querySelector('canvas')!, { keep: true }))
    for (const name of ['Pricing', 'Games', 'Branches']) {
      await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click()
      await expect(page).toHaveURL(`/${name.toLowerCase()}`)
      await pageVisible(page)
    }
    expect(
      await page.evaluate(() =>
        [...document.querySelectorAll('canvas')].map((c) => (c as { keep?: boolean }).keep),
      ),
    ).toEqual([true])
  })

  // On phones and weak computers. Strong ones keep their scenes, see smooth.spec.ts.
  test('scenes are freed: 20 trips between two scenes use no extra memory', async ({ page }) => {
    test.slow()
    await open(page, '/?quality=low')
    /** Goes to a chapter and waits until its scenes are loaded and prepared, and the memory numbers stand still. */
    const visit = (id: string) =>
      page.evaluate(async (chapter) => {
        document.getElementById(chapter)!.scrollIntoView({ behavior: 'instant' as ScrollBehavior })
        let same = 0
        let last = ''
        for (let i = 0; i < 900; i++) {
          await new Promise((done) => requestAnimationFrame(done))
          const { mounted, expected, prepared } = window.__qcore.scenes()
          const now = JSON.stringify([window.__qcore.memory(), mounted])
          // Preparing hidden objects waits for a quiet moment, and the numbers can stand still before it (BUG-037).
          const complete = mounted.join() === expected.join() && mounted.join() === prepared.join()
          same = complete && mounted.includes(chapter) && now === last ? same + 1 : 0
          last = now
          if (same === 60) return mounted
        }
        return null
      }, id)
    expect(await visit('c11')).toEqual(['c11'])
    expect(await visit('c1')).toEqual(['c1', 'c2'])
    const before = await page.evaluate(() => window.__qcore.memory())
    expect(before.geometries).toBeGreaterThan(20) // the desk is really drawn
    for (let i = 0; i < 20; i++) {
      expect(await visit('c11')).toEqual(['c11'])
      expect(await visit('c1')).toEqual(['c1', 'c2'])
    }
    expect(await page.evaluate(() => window.__qcore.memory())).toEqual(before)
    // Leaving again at once, while things are still being prepared, must not leave anything behind either.
    for (let i = 0; i < 8; i++)
      for (const id of ['c11', 'c1'])
        await page.evaluate(async (chapter) => {
          document.getElementById(chapter)!.scrollIntoView({ behavior: 'instant' as ScrollBehavior })
          await new Promise((done) => setTimeout(done, 180))
        }, id)
    expect(await visit('c1')).toEqual(['c1', 'c2'])
    expect(await page.evaluate(() => window.__qcore.memory())).toEqual(before)
  })

  test('3D and page show the same scroll position in every frame, both directions', async ({ page }) => {
    await open(page, '/?quality=low')
    await page.mouse.move(600, 400)
    const measuring = page.evaluate(async () => {
      let worst = 0
      let moved = 0
      let last = scrollY
      const end = performance.now() + 3500
      while (performance.now() < end) {
        await new Promise((done) => requestAnimationFrame(done))
        worst = Math.max(worst, Math.abs(window.__qcore.drawnScroll() - scrollY))
        moved += Math.abs(scrollY - last)
        last = scrollY
      }
      return { worst, moved }
    })
    for (const direction of [1, 1, 1, -1, -1, 1, -1, -1]) {
      await page.mouse.wheel(0, direction * 1400)
      await page.waitForTimeout(300)
    }
    const { worst, moved } = await measuring
    expect(moved).toBeGreaterThan(1200)
    expect(worst).toBeLessThan(1)
  })

  test('the same test address always gives the same picture, also after scrolling away and back', async ({
    browser,
  }) => {
    const shots = await Promise.all(
      [0, 1].map(async () => {
        const page = await browser.newPage({ viewport: { width: 1200, height: 800 } })
        await open(page, frozen('&chapter=c1&progress=0.3'))
        await page.waitForTimeout(500)
        const first = await page.screenshot()
        const y = await page.evaluate(() => scrollY)
        for (const top of [4000, y]) {
          await page.evaluate((value) => scrollTo(0, value), top)
          await page.waitForTimeout(500)
        }
        const again = await page.screenshot()
        await page.close()
        return { first, again }
      }),
    )
    expect(await difference(shots[0]!.first, shots[1]!.first)).toBeLessThan(0.02)
    expect(await difference(shots[0]!.first, shots[0]!.again)).toBeLessThan(0.02)
  })

  test('all quality levels show the same colours, and text stays readable on them', async ({ browser }) => {
    const shot = async (quality: string, theme: string) => {
      const page = await browser.newPage({ viewport: { width: 1200, height: 800 } })
      await open(page, `/?freeze=1&chapter=c9&quality=${quality}&theme=${theme}`)
      await page.addStyleTag({ content: 'body > *:not(#stage) { visibility: hidden !important }' })
      await page.waitForTimeout(400)
      const image = await page.screenshot()
      await page.close()
      return image
    }
    for (const theme of ['night', 'day']) {
      const [high, medium, low] = await Promise.all(
        ['high', 'medium', 'low'].map((quality) => shot(quality, theme)),
      )
      expect(await difference(high!, medium!)).toBeLessThan(2.5)
      expect(await difference(medium!, low!)).toBeLessThan(2.5)

      const { data } = await pixels(high!)
      const linear = (value: number) =>
        value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4
      const light = Array.from(
        { length: data.length / 3 },
        (_, i) =>
          0.2126 * linear(data[i * 3]!) +
          0.7152 * linear(data[i * 3 + 1]!) +
          0.0722 * linear(data[i * 3 + 2]!),
      )
      const extreme = light.reduce((a, b) => (theme === 'night' ? Math.max(a, b) : Math.min(a, b)))
      // Muted text needs 4.5:1. That is a background of at most 0.051 at night and at least 0.69 by day.
      if (theme === 'night') expect(extreme).toBeLessThan(0.051)
      else expect(extreme).toBeGreaterThan(0.69)
    }
  })

  test('drawing stays inside the limits', async ({ page }) => {
    await open(page, '/?quality=high')
    await page.mouse.move(500, 400)
    const cost = await page.evaluate(async () => {
      const frame = () => new Promise((done) => requestAnimationFrame(done))
      await frame()
      window.__qcore.frameStart()
      await frame()
      return window.__qcore.frameCost()
    })
    expect(cost.calls).toBeGreaterThan(3)
    expect(cost.calls).toBeLessThan(150)
    expect(cost.triangles).toBeLessThan(700_000)
  })

  test('quality drops by itself on a slow computer', async ({ page }) => {
    await open(page, '/?quality=high')
    await page.evaluate(() => window.__qcore.unlock())
    const session = await page.context().newCDPSession(page)
    await session.send('Emulation.setCPUThrottlingRate', { rate: 10 })
    await expect(async () => {
      // Movement keeps the engine out of its power saving mode.
      await page.mouse.move(300 + Math.random() * 500, 400)
      expect(await page.evaluate(() => document.documentElement.dataset.quality)).not.toBe('high')
    }).toPass({ timeout: 25_000, intervals: [150] })
  })

  test('a lost graphics chip falls back to still images, recovers once, then stays off', async ({ page }) => {
    await open(page, '/?quality=medium')
    await page.evaluate(() => window.__qcore.loseContext())
    await expect(page.locator('html')).not.toHaveAttribute('data-stage', 'live')
    // Either the still picture has arrived already, or the drawing of the logo is there.
    await expect(page.locator('#c1 [data-still="loaded"], #c1 [data-mark]').first()).toBeVisible()
    await live(page)
    await page.evaluate(() => window.__qcore.loseContext())
    await expect(page.locator('html')).toHaveAttribute('data-quality', 'off')
    await expect(page.locator('canvas')).toHaveCount(0)
    await expect(page.getByRole('contentinfo')).toContainText('3D is not available on this device')
  })

  test('reduced motion and the Off setting never load the engine', async ({ page }) => {
    const engine: string[] = []
    page.on('response', async (response) => {
      if (
        response.url().includes('/_next/static/chunks/') &&
        (await response.text().catch(() => '')).includes('WebGLRenderer')
      )
        engine.push(response.url())
    })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-quality', 'off')
    await page.waitForTimeout(800)
    expect(engine).toEqual([])
    // A still picture of the scene takes the place of the 3D, and the chapter is one normal screen.
    const stills = page.locator('[data-still]')
    await expect(stills).toHaveCount(20)
    for (const still of await stills.all()) {
      await still.scrollIntoViewIfNeeded()
      await expect
        .poll(() => still.evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(600)
    }
    const still = stills.first()
    await expect(still).toBeVisible()
    await expect
      .poll(() => still.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(600)
    expect(await page.locator('#c1').evaluate((section) => section.clientHeight / innerHeight)).toBeLessThan(
      1.1,
    )
  })

  test('the switch from the monitor to the lounge cannot be seen', async ({ browser }) => {
    test.slow()
    for (const [width, height, quality] of [
      [1200, 750, 'high'],
      [390, 844, 'low'],
    ] as const) {
      const page = await browser.newPage({ viewport: { width, height } })
      await open(page, `/?freeze=1&quality=${quality}&theme=night&chapter=c1&progress=0.8`)
      await page.addStyleTag({ content: 'body > *:not(#stage) { visibility: hidden !important }' })
      // One picture per scroll pixel around the switch at 85%.
      const from = await page.evaluate(() => {
        const section = document.getElementById('c1')!
        return Math.floor((section.offsetHeight - innerHeight) * 0.85) - 3
      })
      const shots: Buffer[] = []
      for (let i = 0; i < 7; i++) {
        await page.evaluate((y) => scrollTo(0, y), from + i)
        await page.waitForTimeout(150)
        shots.push(await page.screenshot())
      }
      const steps: number[] = []
      for (let i = 1; i < shots.length; i++) steps.push(await difference(shots[i - 1]!, shots[i]!))
      const usual = [...steps].sort((a, b) => a - b)[2]!
      // The step across the switch is no bigger than any other step of one pixel.
      expect(Math.max(...steps), `${quality}: ${steps.map((s) => s.toFixed(3)).join(' ')}`).toBeLessThan(
        usual * 1.6 + 0.12,
      )
      await page.close()
    }
  })

  for (const [part, places] of Object.entries(TEXT_PLACES))
    test(`text on top of the 3D scenes is readable, day and night, computer and phone: ${part}`, async ({
      browser,
    }) => {
      test.slow()
      const linear = (v: number) =>
        v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4
      const light = (r: number, g: number, b: number) =>
        0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
      const problems: string[] = []
      const check = async (
        width: number,
        height: number,
        theme: string,
        chapter: string,
        progress: number,
      ) => {
        const page = await browser.newPage({ viewport: { width, height } })
        await open(
          page,
          `/?freeze=1&quality=${width < 800 ? 'low' : 'high'}&theme=${theme}&chapter=${chapter}&progress=${progress}`,
        )
        await page.waitForTimeout(700)
        const texts = await page.evaluate((id) => {
          const wanted = [
            ...document.querySelectorAll<HTMLElement>(
              `#${id} h1, #${id} h2:not(.sr-only), #${id} h3, #${id} p, #${id} nav a, #${id} [data-part], #${id} .arena-tabs span, .site-bar nav a`,
            ),
          ]
          // Text for screen readers only is cut down to nothing with this clip-path.
          const cutAway = (element: Element | null): boolean =>
            !!element &&
            (getComputedStyle(element).clipPath === 'inset(50%)' || cutAway(element.parentElement))
          const visible = wanted.filter(
            (element) =>
              element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
              !cutAway(element),
          )
          const result = visible.map((element) => {
            const range = document.createRange()
            const boxes: DOMRect[] = []
            const parts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
            while (parts.nextNode()) {
              if (cutAway(parts.currentNode.parentElement)) continue
              range.selectNodeContents(parts.currentNode)
              boxes.push(...range.getClientRects())
            }
            const style = getComputedStyle(element)
            const probe = document.createElement('canvas').getContext('2d')!
            probe.fillStyle = style.color
            probe.fillRect(0, 0, 1, 1)
            return {
              name: element.textContent!.slice(0, 24),
              large:
                parseFloat(style.fontSize) >= 24 ||
                (parseFloat(style.fontSize) >= 18.6 && Number(style.fontWeight) >= 700),
              color: [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3),
              boxes: boxes.map(({ x, y, width, height }) => ({ x, y, width, height })),
            }
          })
          const style = document.createElement('style')
          style.textContent =
            'main *, header * { color: transparent !important; border-color: transparent !important } main .btn, main kbd { visibility: hidden !important }'
          document.head.append(style)
          return result
        }, chapter)
        await page.waitForTimeout(200)
        const image = await pixels(await page.screenshot())
        expect(texts.length).toBeGreaterThan(1)
        for (const text of texts) {
          const ink = light(text.color[0]!, text.color[1]!, text.color[2]!)
          const ratios: number[] = []
          for (const box of text.boxes)
            for (let y = Math.max(0, Math.floor(box.y)); y < Math.min(height, box.y + box.height); y += 2)
              for (let x = Math.max(0, Math.floor(box.x)); x < Math.min(width, box.x + box.width); x += 2) {
                const i = (y * image.width + x) * 3
                const back = light(image.data[i]!, image.data[i + 1]!, image.data[i + 2]!)
                ratios.push((Math.max(ink, back) + 0.05) / (Math.min(ink, back) + 0.05))
              }
          // Single bright particles behind a letter do not matter, so the worst 1% of the pixels is left out.
          const worst = ratios.sort((a, b) => a - b)[Math.floor(ratios.length * 0.01)] ?? 99
          if (worst < (text.large ? 3 : 4.5))
            problems.push(`${chapter} ${progress} ${theme} ${width}px "${text.name}" ${worst.toFixed(2)}`)
        }
        await page.close()
      }
      for (const [chapter, progress] of places)
        for (const [width, height] of [
          [1440, 900],
          [1024, 768],
          [390, 844],
        ] as const)
          await Promise.all(['night', 'day'].map((theme) => check(width, height, theme, chapter, progress)))
      expect(problems).toEqual([])
    })

  const goTo = (page: Page, progress: number) =>
    page.evaluate((value) => {
      const section = document.getElementById('c2')!
      scrollTo(0, section.offsetTop + (section.offsetHeight - innerHeight) * value)
    }, progress)

  test('the tour never shows a black or empty picture', async ({ browser }) => {
    test.slow()
    for (const theme of ['night', 'day']) {
      const page = await browser.newPage({ viewport: { width: 960, height: 600 } })
      await open(page, `/?freeze=1&quality=high&theme=${theme}&chapter=c2`)
      await page.addStyleTag({ content: 'body > *:not(#stage) { visibility: hidden !important }' })
      const empty: string[] = []
      for (let step = 0; step <= 24; step++) {
        await goTo(page, step / 26)
        await page.waitForTimeout(160)
        const { channels } = await sharp(await page.screenshot()).stats()
        // One bad number in a shader spreads through the glow effect and turns everything black.
        const contrast = Math.max(...channels.map((channel) => channel.stdev))
        const brightness = Math.max(...channels.map((channel) => channel.mean))
        if (contrast < 6 || brightness < 6) empty.push(`${theme} ${(step / 26).toFixed(2)}`)
      }
      expect(empty).toEqual([])
      await page.close()
    }
  })

  test('the halls stay inside the drawing limits on computers and phones', async ({ browser }) => {
    for (const [quality, width, height, calls, triangles] of [
      ['high', 1280, 800, 150, 700_000],
      ['low', 390, 844, 80, 200_000],
    ] as const) {
      const page = await browser.newPage({ viewport: { width, height } })
      await open(page, `/?quality=${quality}&chapter=c2`)
      for (const progress of [0.1, 0.3, 0.5, 0.7, 0.9]) {
        await goTo(page, progress)
        await page.waitForTimeout(900)
        const cost = await page.evaluate(async () => {
          const frame = () => new Promise((done) => requestAnimationFrame(done))
          dispatchEvent(new PointerEvent('pointermove', { clientX: 300, clientY: 300 }))
          await frame()
          window.__qcore.frameStart()
          await frame()
          return window.__qcore.frameCost()
        })
        expect(cost.calls, `${quality} ${progress}`).toBeGreaterThan(3)
        expect(cost.calls, `${quality} ${progress}`).toBeLessThan(calls)
        expect(cost.triangles, `${quality} ${progress}`).toBeLessThan(triangles)
      }
      await page.close()
    }
  })

  test('captions follow the camera and the tour can be skipped', async ({ page }) => {
    await open(page, '/?quality=low&chapter=c2')
    for (const [progress, title] of [
      [0, 'Follow the lights'],
      [0.32, 'Take a seat'],
      [0.72, 'Or take a shot'],
    ] as const) {
      await goTo(page, progress)
      const heading = page.locator('#c2').getByRole('heading', { name: title })
      await expect(heading).toBeVisible()
      await expect
        .poll(() =>
          page
            .locator('#c2 [data-stop]')
            .evaluateAll((stops) => stops.filter((stop) => getComputedStyle(stop).opacity !== '0').length),
        )
        .toBe(1)
    }
    await page.getByRole('link', { name: 'Skip the tour' }).click()
    await expect
      .poll(() => page.evaluate(() => Math.abs(document.getElementById('c3')!.getBoundingClientRect().top)))
      .toBeLessThan(4)
  })

  test('without 3D every stop of the tour is a visible picture with its text', async ({ browser }) => {
    const reduced = await browser.newContext({
      reducedMotion: 'reduce',
      viewport: { width: 1200, height: 750 },
    })
    const switchedOff = await browser.newContext({ viewport: { width: 390, height: 844 } })
    await switchedOff.addInitScript(() => localStorage.setItem('qcore-graphics', 'off'))
    for (const context of [reduced, switchedOff]) {
      const page = await context.newPage()
      await page.goto('/')
      await page.waitForSelector('html[data-scroll="ready"][data-quality="off"]', { state: 'attached' })
      for (const title of ['Follow the lights', 'Take a seat', 'Or take a shot']) {
        const stop = page.locator('#c2 [data-stop]', { hasText: title })
        await stop.evaluate((element) => element.scrollIntoView())
        await page.waitForTimeout(500)
        await expect(stop.getByRole('heading')).toBeVisible()
        expect(
          await stop.evaluate((element) =>
            element.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
          ),
        ).toBe(true)
        // The upper half of the screen has only the picture. An empty screen has no contrast.
        const { width, height } = page.viewportSize()!
        const { channels } = await sharp(
          await page.screenshot({ clip: { x: 0, y: 90, width, height: height / 2 } }),
        ).stats()
        expect(Math.max(...channels.map((channel) => channel.stdev)), title).toBeGreaterThan(6)
      }
      await context.close()
    }
  })

  test('the ball and the crosshair stand beside their texts, never behind them', async ({ browser }) => {
    for (const [width, height] of [
      [1440, 900],
      [1024, 768],
      [390, 844],
    ] as const) {
      const page = await browser.newPage({ viewport: { width, height } })
      await open(page, `/?freeze=1&quality=low&theme=night&chapter=c3&progress=0.47`)
      for (const [progress, title] of [
        [0.47, 'Billiards'],
        [0.92, 'Esports'],
      ] as const) {
        await page.evaluate((value) => {
          const section = document.getElementById('c3')!
          scrollTo(0, section.offsetTop + (section.offsetHeight - innerHeight) * value)
        }, progress)
        await page.waitForTimeout(400)
        const heading = page.locator('#c3').getByRole('heading', { name: title, exact: true })
        await expect(heading).toBeVisible()
        await expect
          .poll(() =>
            page
              .locator('#c3 [data-stop]')
              .evaluateAll((stops) => stops.filter((stop) => getComputedStyle(stop).opacity !== '0').length),
          )
          .toBe(1)
        const text = (await heading.locator('..').boundingBox())!
        await page.addStyleTag({ content: '#page { visibility: hidden !important }' })
        // Behind the text there is only the calm background: no bright particles.
        const { channels } = await sharp(await page.screenshot({ clip: text })).stats()
        expect(Math.max(...channels.map((channel) => channel.stdev)), `${title} ${width}`).toBeLessThan(16)
        await page.evaluate(() => document.head.lastElementChild!.remove())
      }
      await page.close()
    }
  })
})
