import { defineConfig } from '@playwright/test'
import { ADMIN_PORT, DATABASE_PORT, PORT as port } from './tests/e2e/ports'

const WITH_3D = [
  '**/engine.spec.ts',
  '**/boot.spec.ts',
  '**/regressions.spec.ts',
  '**/regressions-2.spec.ts',
  '**/cards.spec.ts',
  '**/rig.spec.ts',
  '**/phone.spec.ts',
  '**/phone-layout.spec.ts',
  '**/phone-chip.spec.ts',
  '**/arena.spec.ts',
  '**/break.spec.ts',
  '**/tournament.spec.ts',
  '**/exit.spec.ts',
  '**/smooth.spec.ts',
]

/** See tests/e2e/fake-supabase.mts. Tests never talk to the real project. */
const database = {
  command: `pnpm exec tsx tests/e2e/fake-supabase.mts ${DATABASE_PORT}`,
  url: `http://localhost:${DATABASE_PORT}/health`,
  reuseExistingServer: false,
}
const site = (ownPort: number, env: Record<string, string>) => ({
  command: `pnpm start --port ${ownPort}`,
  url: `http://localhost:${ownPort}`,
  reuseExistingServer: false,
  env: {
    ALLOW_DEMO_DATA: 'true',
    KEEP_BUILD: 'true',
    NEXT_PUBLIC_SITE_URL: `http://localhost:${ownPort}`,
    NEXT_PUBLIC_SUPABASE_URL: `http://localhost:${DATABASE_PORT}`,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
    ...env,
  },
})
/** The 3D tests do not need the admin panel, and the computer has enough to do with them. */
const only3D =
  process.argv.includes('--project=engine') && !process.argv.some((arg) => /=(desktop|phone)$/.test(arg))

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: '50%',
  timeout: 30_000,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    channel: process.env.E2E_CHANNEL ?? 'chrome',
    // Draw 3D with the real graphics chip instead of slow software drawing.
    launchOptions: {
      args: [
        '--enable-gpu',
        '--ignore-gpu-blocklist',
        ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []),
      ],
    },
  },
  projects: [
    { name: 'desktop', testIgnore: WITH_3D, use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'phone',
      testIgnore: WITH_3D,
      use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    },
    // Real 3D. Only two at a time, because they share one graphics chip.
    {
      name: 'engine',
      testMatch: WITH_3D,
      workers: 2,
      timeout: 45_000,
      use: { viewport: { width: 1280, height: 800 } },
    },
  ],
  // Tests run against a production build: run `pnpm build` first.
  webServer: [
    site(port, { DATA_SOURCE: 'fixtures' }),
    // The admin panel has a website of its own, which reads from a database. Tests change values there.
    ...(only3D ? [] : [site(ADMIN_PORT, { DATA_SOURCE: 'supabase' }), database]),
  ],
})
