import path from 'node:path'
import { defineConfig } from 'vitest/config'

// Database tests: a real Postgres inside the test process, so nothing has to be installed and no account is needed.
export default defineConfig({
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  test: { include: ['tests/db/**/*.test.ts'], environment: 'node', testTimeout: 30_000, hookTimeout: 60_000 },
})
