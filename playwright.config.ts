import { defineConfig, devices } from '@playwright/test'

// Browser tests run against the built site, served the way GitHub Pages
// serves it (scripts/serve-dist.mjs), so what gets tested is what deploys.
// Run `npm run build` first.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:4321',
    colorScheme: 'dark',
    // The page fades in on load. Tests click and hover things, and a row that
    // is still sliding up can slip out from under the pointer, so they run
    // with motion off. motion.spec.ts checks the fade itself.
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node scripts/serve-dist.mjs 4321',
    url: 'http://localhost:4321/',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
})
