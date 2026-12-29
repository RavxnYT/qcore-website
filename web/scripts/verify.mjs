// Runs the independent checks at the same time, then the build.
import { spawn } from 'node:child_process'

const run = (name, args, env = {}) =>
  new Promise((resolve) => {
    const started = Date.now()
    let output = ''
    const child = spawn(`pnpm ${args.join(' ')}`, { shell: true, env: { ...process.env, ...env } })
    child.stdout.on('data', (d) => (output += d))
    child.stderr.on('data', (d) => (output += d))
    child.on('close', (code) => {
      const seconds = ((Date.now() - started) / 1000).toFixed(1)
      console.log(`${code === 0 ? 'PASS' : 'FAIL'}  ${name}  (${seconds}s)`)
      if (code !== 0 || name.startsWith('test') || name === 'budgets') console.log(output.trimEnd())
      resolve(code === 0)
    })
  })

const checks = await Promise.all([
  run('typecheck', ['typecheck']),
  run('lint', ['lint']),
  run('test', ['test']),
  run('test:db', ['test:db']),
])
const built =
  checks.every(Boolean) &&
  (await run('build', ['build'], { ALLOW_DEMO_DATA: 'true', NEXT_PUBLIC_TEST_MODE: 'true' }))
const light = built && (await run('budgets', ['check:budgets']))
process.exit(light ? 0 : 1)
