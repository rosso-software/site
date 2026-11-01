import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end checks of the built site (ADR-023): accessibility (axe),
 * keyboard, reduced motion, touch targets, SEO markup and CSP. Local only:
 * not part of `npm run build` nor of the Workers Builds pipeline.
 *
 * Runs against `vite preview`, which serves dist/ on workerd with the real
 * `_headers` (CSP included), so run `npm run build` first.
 */
const PORT = 4173

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: true,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: `npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
})
