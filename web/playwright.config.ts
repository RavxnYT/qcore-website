import { defineConfig } from '@playwright/test'

const port = Number(process.env.E2E_PORT ?? 3200)

const WITH_3D = [
  '**/engine.spec.ts',
  '**/boot.spec.ts',
  '**/regressions.spec.ts',
  '**/regressions-2.spec.ts',
  '**/cards.spec.ts',
  '**/rig.spec.ts',
  '**/phone.spec.ts',
  '**/arena.spec.ts',
  '**/break.spec.ts',
  '**/tournament.spec.ts',
  '**/exit.spec.ts',
  '**/smooth.spec.ts',
]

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
  webServer: {
    command: `pnpm start --port ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    env: { ALLOW_DEMO_DATA: 'true' },
  },
})
