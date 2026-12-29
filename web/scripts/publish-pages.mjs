// Puts the site online on GitHub Pages. Only when the owner asked for it. Run: pnpm publish:pages
// It makes two branches in the public repository: gh-pages with the finished site, and main with its source code.
// Plans, bug list and working notes stay on this computer, see PRIVATE.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const REPO = 'https://github.com/RavxnYT/qcore-website.git'
const SITE = 'https://ravxnyt.github.io'
const FOLDER = '/qcore-website'
const PRIVATE = [
  'PLAN.md',
  'PROGRESS.md',
  'REVIEW.md',
  'AGENTS.md',
  'CLAUDE.md',
  '.claude',
  'supabase',
  // The admin panel and everything about its database stay private too. The public pages do not need them.
  'web/src/app/admin',
  'web/src/components/admin',
  'web/src/lib/admin',
  'web/src/lib/auth',
  'web/src/lib/photo-url.ts',
  'web/src/proxy.server.ts',
  'web/src/styles/admin.css',
  'web/tests/db',
  'web/tests/e2e/admin*',
  'web/tests/e2e/fake-supabase.mts',
  'web/scripts/check-database.mts',
  'web/scripts/make-seed.mts',
]

const web = path.resolve(import.meta.dirname, '..')
const root = path.resolve(web, '..')
const out = path.join(web, 'out')
const run = (command, args, { cwd = root, env = {}, input } = {}) => {
  const result = spawnSync(command, args, {
    cwd,
    input,
    encoding: 'utf8',
    shell: command === 'pnpm',
    env: { ...process.env, ...env },
  })
  if (result.status === 0) return result.stdout.trim()
  console.error(result.stdout, result.stderr)
  throw new Error(`${command} ${args[0]} failed`)
}
const who = ['-c', 'user.name=Qcore Website', '-c', 'user.email=website@qcore.invalid']

const buildOnly = process.argv.includes('--build-only')
if (!buildOnly && run('git', ['status', '--porcelain']))
  throw new Error('Commit first. Only saved work is published.')
const version = run('git', ['rev-parse', '--short', 'HEAD'])

run('pnpm', ['typecheck'], { cwd: web })
console.log('Building the site as files ...')
fs.rmSync(out, { recursive: true, force: true })
run('pnpm', ['build'], {
  cwd: web,
  env: {
    STATIC_EXPORT: 'true',
    NEXT_PUBLIC_BASE_PATH: FOLDER,
    NEXT_PUBLIC_SITE_URL: SITE,
    NEXT_PUBLIC_TEST_MODE: '',
    ALLOW_DEMO_DATA: 'true',
  },
})
// On Windows Next.js saves the files for faster page changes in folders (__next.a/b.txt), but the site asks for
// them with dots (__next.a.b.txt).
for (const entry of fs.readdirSync(out, { recursive: true, withFileTypes: true })) {
  const parts = path.relative(out, path.join(entry.parentPath, entry.name)).split(path.sep)
  const first = parts.findIndex((part) => part.startsWith('__next.'))
  if (!entry.isFile() || first < 0 || first === parts.length - 1) continue
  const target = path.join(out, ...parts.slice(0, first), parts.slice(first).join('.'))
  fs.renameSync(path.join(out, ...parts), target)
}
// The lab exists only during development.
fs.rmSync(path.join(out, 'dev'), { recursive: true, force: true })
// Without this file GitHub leaves out every folder that starts with an underscore.
fs.writeFileSync(path.join(out, '.nojekyll'), '')
if (buildOnly) process.exit(0)

console.log('Uploading the site ...')
run('git', ['init', '-q', '-b', 'gh-pages'], { cwd: out })
run('git', ['add', '-A'], { cwd: out })
run('git', [...who, 'commit', '-q', '-m', `Site from ${version}`], { cwd: out })
run('git', ['push', '-q', '--force', REPO, 'gh-pages'], { cwd: out })
fs.rmSync(path.join(out, '.git'), { recursive: true, force: true })

console.log('Uploading the source code ...')
const env = { GIT_INDEX_FILE: path.join(root, '.git', 'index-public') }
run('git', ['read-tree', 'HEAD'], { env })
run('git', ['rm', '-r', '-q', '--cached', '--ignore-unmatch', ...PRIVATE], { env })
const tree = run('git', ['write-tree'], { env })
fs.rmSync(env.GIT_INDEX_FILE, { force: true })
const last = run('git', ['ls-remote', REPO, 'refs/heads/main']).split('\t')[0]
if (last) run('git', ['fetch', '-q', REPO, 'main'])
const parents = last ? ['-p', last] : []
const commit = run('git', [
  ...who,
  'commit-tree',
  tree,
  ...parents,
  '-m',
  `Qcore website, version ${version}`,
])
run('git', ['push', '-q', REPO, `${commit}:refs/heads/main`])
console.log(`Online in a minute: ${SITE}${FOLDER}/`)
