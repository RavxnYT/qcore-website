// Takes the still pictures of the 3D chapters for visitors without 3D (plan 15.3).
// Needs a build made by `pnpm verify`. Run: pnpm stills, or for some of them only: pnpm stills c4
import { chromium } from '@playwright/test'
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs/promises'
import sharp from 'sharp'

const PORT = 3300
const CHAPTERS = [
  { file: 'c1', id: 'c1', progress: 0 },
  { file: 'c2-entrance', id: 'c1', progress: 0.97 },
  { file: 'c2-pcs', id: 'c2', progress: 0.27 },
  { file: 'c2-billiards', id: 'c2', progress: 0.76 },
  { file: 'c3-ball', id: 'c3', progress: 0.47 },
  { file: 'c3-crosshair', id: 'c3', progress: 0.92 },
  // Only the picture inside the card. Progress: the middle of each rest, see scenes/cards/timeline.ts.
  ...['road', 'water', 'hills', 'street'].map((art, i) => ({
    file: `c4-${art}`,
    id: 'c4',
    progress: (i * 1.5 + 0.25) / 5,
    card: `[data-art="${art}"] .branch-frame`,
  })),
  { file: 'c5-rig', id: 'c5', progress: 1 },
  // Computers travel through the games by scrolling, phones by swiping. See scenes/arena/timeline.ts.
  ...['sand', 'river', 'magic', 'storm', 'field'].map((art, game) => ({
    file: `c6-${art}`,
    id: 'c6',
    progress: (game * 2 + 0.5) / 9,
    game,
  })),
  // The whole table from above with all trails, cut along its edge. See shotAt in scenes/break/timeline.ts.
  { file: 'c7-break', id: 'c7', progress: 0.62, clip: { x: 30, y: 129, width: 1860, height: 1027 } },
  // The trophy with its light. The same picture for every screen, the page fades its edges.
  { file: 'c8-trophy', id: 'c8', progress: 1, card: '[data-gl-anchor="c8-trophy"]', edge: -56, single: true },
  // The desk at the end, for the same screens as the desk at the beginning.
  { file: 'c11-desk', id: 'c11', progress: 1 },
  // The open PC. Names point at its parts, so the places of the parts are saved as well.
  { file: 'c5-parts', id: 'c5', progress: 0.67, points: 'src/motion/rig-still.json' },
]
const SIZES = [
  { suffix: '', width: 1920, height: 1200 },
  { suffix: '-phone', width: 780, height: 1688 },
  // Only for pictures of one object, which must not be cut (see ChapterStill.tsx).
  { suffix: '-small', width: 340, height: 600, density: 2, shape: true },
  { suffix: '-tablet', width: 768, height: 1024, density: 1.5, shape: true },
  { suffix: '-wide', width: 844, height: 390, density: 2, shape: true },
]
const LIMIT_KB = 260
const only = process.argv[2] ?? ''
const saved = {}

const server = spawn(`pnpm exec next start --port ${PORT}`, {
  shell: true,
  env: { ...process.env, ALLOW_DEMO_DATA: 'true' },
})
const stop = () =>
  process.platform === 'win32'
    ? spawnSync('taskkill', ['/F', '/T', '/PID', String(server.pid)])
    : server.kill()
try {
  for (let i = 0; i < 60; i++) {
    if (
      await fetch(`http://localhost:${PORT}/`).then(
        (r) => r.ok,
        () => false,
      )
    )
      break
    await new Promise((done) => setTimeout(done, 250))
  }
  await fs.mkdir('public/posters', { recursive: true })
  const args = [
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []),
  ]
  const browser = await chromium.launch({ channel: 'chrome', args })
  let failed = false
  for (const {
    file: name,
    id,
    progress,
    card,
    points,
    game,
    clip: part,
    single,
    edge = 40,
  } of CHAPTERS.filter(({ file }) => file.startsWith(only)))
    await Promise.all(
      SIZES.filter(({ shape }) => !shape || /^c[13]-|^c1$|^c5-rig|^c11/.test(name))
        // A part of the picture is the same for every screen.
        .filter(({ suffix }) => (!part && !single) || !suffix)
        .flatMap((size) => ['night', 'day'].map((theme) => ({ ...size, theme })))
        .map(async ({ suffix, width, height, density = 1, theme }) => {
          const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: density })
          await page.goto(
            `http://localhost:${PORT}/?chapter=${id}&progress=${progress}&freeze=1&quality=high&theme=${theme}`,
          )
          await page.waitForSelector('html[data-stage="live"][data-scroll="ready"]', { state: 'attached' })
          await page.addStyleTag({
            content: 'body > *:not(#stage) { visibility: hidden !important } nextjs-portal { display: none }',
          })
          if (game !== undefined && width < 1024)
            await page.evaluate((index) => {
              const row = document.querySelector('.arena-row')
              row.scrollTo({ left: index * row.clientWidth, behavior: 'instant' })
            }, game)
          await page.waitForTimeout(800)
          const file = `public/posters/${name}-${theme}${suffix}.webp`
          // Without the cut corners, because the page cuts them itself.
          const box = card && (await page.locator(card).boundingBox())
          const clip =
            part ??
            (box && {
              x: box.x + edge,
              y: box.y + edge,
              width: box.width - 2 * edge,
              height: box.height - 2 * edge,
            })
          const { size } = await sharp(await page.screenshot(clip ? { clip } : {}))
            .webp({ quality: 76, effort: 6 })
            .toFile(file)
          if (points && theme === 'night') {
            const places = await page.evaluate(() => window.__qcore.rigPoints())
            saved[points] ??= {}
            saved[points][suffix ? 'tall' : 'wide'] = places.map(({ x, y }) => [
              Number((x / width).toFixed(4)),
              Number((y / height).toFixed(4)),
            ])
          }
          await page.close()
          const kb = size / 1024
          failed ||= kb > LIMIT_KB
          console.log(`${kb > LIMIT_KB ? 'FAIL' : 'PASS'}  ${file}  ${kb.toFixed(0)} KB`)
        }),
    )
  await browser.close()
  for (const [file, { wide, tall }] of Object.entries(saved)) {
    await fs.writeFile(file, JSON.stringify({ wide, tall }))
    spawnSync(`pnpm exec prettier --write ${file}`, { shell: true })
    console.log(`SAVED ${file}. Build again, because the page contains these numbers.`)
  }
  process.exitCode = failed ? 1 : 0
} finally {
  stop()
}
