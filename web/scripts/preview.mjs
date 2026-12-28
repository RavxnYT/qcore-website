// Shows the finished site at full speed, from the last build of `pnpm verify`. The development server on port 3000 is
// always slower, because it checks everything while you look. Run: pnpm preview
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const PORT = 3002
const web = path.resolve(import.meta.dirname, '..')
if (!fs.existsSync(path.join(web, '.next/BUILD_ID'))) {
  console.error('There is no finished build yet. Run `pnpm verify` first.')
  process.exit(1)
}
console.log(`Finished version: http://localhost:${PORT}`)
const server = spawn(`pnpm exec next start --port ${PORT}`, {
  cwd: web,
  shell: true,
  stdio: 'inherit',
  env: { ...process.env, ALLOW_DEMO_DATA: 'true' },
})
server.on('exit', (code) => process.exit(code ?? 0))
