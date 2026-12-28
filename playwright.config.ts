import { defineConfig, devices } from '@playwright/test'

const PORT = Number(process.env.E2E_PORT ?? 4173)
const BASE_URL = `http://127.0.0.1:${PORT}`

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
    {
      name: 'mobile',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 375, height: 812 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: 'reduced-motion',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
        reducedMotion: 'reduce',
      },
      // The reduced-motion/no-js profiles run the motion tracer and the
      // discovery-tour suite; both specs gate their JS-dependent tests per
      // project so desktop-layout assumptions never leak into these profiles.
      testMatch: /(?:motion|discovery-tour|command-palette|phase11|phase12)\.spec\.ts/,
    },
    {
      name: 'no-js',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
        javaScriptEnabled: false,
      },
      testMatch: /(?:motion|discovery-tour|command-palette|phase11|phase12)\.spec\.ts/,
    },
  ],
  webServer: {
    command: `PORT=${PORT} node scripts/serve-static.mjs`,
    url: `${BASE_URL}/en`,
    reuseExistingServer: !process.env.CI,
    timeout: 15_000,
  },
})
