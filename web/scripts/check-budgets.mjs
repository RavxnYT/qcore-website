// Size limits from plan 16.2. Run after a build. A broken limit fails `pnpm verify`.
// The numbers come from a real browser: everything a page downloads before the 3D engine, not only the scripts that
// are written in the HTML (BUG-014).
import { chromium } from '@playwright/test'
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import { gzipSync } from 'node:zlib'

const LIMITS = { page: 200, engine: 450, model: 2500, modelLow: 1000 }
// For testing this script itself: BUDGET_SCALE=0.5 halves every limit.
const scale = Number(process.env.BUDGET_SCALE ?? 1)
const PORT = 3301
const PAGES = ['/', '/branches', '/games', '/pricing', '/tournaments', '/book']
let failed = false

const report = (name, kb, limit) => {
  const bad = kb > limit * scale
  failed ||= bad
  console.log(
    `${bad ? 'FAIL' : 'PASS'}  ${name.padEnd(34)} ${kb.toFixed(1).padStart(7)} KB of ${limit * scale} KB`,
  )
}

/** Sizes of all scripts of a page in the order in which they were asked for. */
async function scriptsOf(browser, path, graphics, width) {
  const context = await browser.newContext({ viewport: { width, height: 844 } })
  if (graphics !== 'auto')
    await context.addInitScript((value) => localStorage.setItem('qcore-graphics', value), graphics)
  const page = await context.newPage()
  const asked = []
  page.on('request', (request) => {
    if (request.resourceType() === 'script' && request.url().includes('/_next/static/'))
      asked.push({ request, at: performance.now() })
  })
  await page.goto(`http://localhost:${PORT}${path}`)
  await page.waitForSelector(
    graphics === 'off' ? 'html[data-scroll="ready"]' : 'html[data-stage="live"], html[data-quality="off"]',
    { state: 'attached', timeout: 20_000 },
  )
  await page.waitForTimeout(1500)
  const result = await Promise.all(
    asked.map(async ({ request, at }) => {
      const body = await (await request.response()).body()
      const text = body.toString()
      const name = request.url().split('/').pop()
      return { name, at, kb: gzipSync(body).length / 1024, text, renderer: text.includes('WebGLRenderer') }
    }),
  )
  await context.close()
  return result
}
/**
 * Splits the scripts at the first file of the 3D engine. The engine is one import() of several files. Its list stands
 * in the code of the page, and the browser asks for all of them in one go, so the engine begins with the first file
 * of that list. Anything before it counts for the page, however short before (BUG-014).
 */
function splitAtEngine(scripts) {
  const sorted = [...scripts].sort((a, b) => a.at - b.at)
  const renderer = sorted.findIndex((script) => script.renderer)
  if (renderer < 0) return null
  const lists = sorted.flatMap(({ text }) => text.match(/\[(?:"static\/chunks\/[^"]+",?)+\]/g) ?? [])
  const engine = lists.filter((list) => list.includes(`/${sorted[renderer].name}"`)).join()
  if (!engine) throw new Error('The list of the 3D files was not found, so the page cannot be measured.')
  let first = renderer
  while (first > 0 && engine.includes(`/${sorted[first - 1].name}"`)) first--
  return { before: sorted.slice(0, first), engine: sorted.slice(first) }
}
const total = (scripts) => scripts.reduce((sum, { kb }) => sum + kb, 0)

const server = spawn(`pnpm exec next start --port ${PORT}`, {
  shell: true,
  env: { ...process.env, ALLOW_DEMO_DATA: 'true' },
})
const stop = () =>
  process.platform === 'win32'
    ? spawnSync('taskkill', ['/F', '/T', '/PID', String(server.pid)])
    : server.kill()
try {
  for (let i = 0; i < 80; i++) {
    const up = await fetch(`http://localhost:${PORT}/`).then(
      (response) => response.ok,
      () => false,
    )
    if (up) break
    await new Promise((done) => setTimeout(done, 150))
  }
  const args = ['--enable-gpu', '--ignore-gpu-blocklist']
  if (process.platform === 'win32') args.push('--use-angle=d3d11')
  const browser = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? 'chrome', args })
  const [plain, phone, computer] = await Promise.all([
    Promise.all(PAGES.map((path) => scriptsOf(browser, path, 'off', 390))),
    scriptsOf(browser, '/', 'auto', 390),
    scriptsOf(browser, '/', 'high', 1440),
  ])
  await browser.close()
  PAGES.forEach((path, i) => report(`${path} without 3D`, total(plain[i]), LIMITS.page))
  for (const [name, scripts] of [
    ['/ before 3D, Auto', phone],
    ['/ before 3D, High', computer],
  ]) {
    const parts = splitAtEngine(scripts)
    if (!parts) {
      console.log(`      ${name}: this computer shows no 3D, so everything counts`)
      report(name, total(scripts), LIMITS.page)
      continue
    }
    report(name, total(parts.before), LIMITS.page)
    report(name.replace('before 3D', '3D engine'), total(parts.engine), LIMITS.engine)
  }
} finally {
  stop()
}

const models = fs.existsSync('public/models')
  ? fs.readdirSync('public/models').filter((file) => file.endsWith('.glb'))
  : []
for (const file of models)
  report(
    `model ${file}`,
    fs.statSync(`public/models/${file}`).size / 1024,
    file.endsWith('.low.glb') ? LIMITS.modelLow : LIMITS.model,
  )
process.exit(failed ? 1 : 0)
