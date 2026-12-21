/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config'

// getViteConfig loads astro.config.ts, which is what lets tests import from
// astro:content. The global setup puts the synced content where that import
// looks for it; see tests/setup/content-store.ts.
export default getViteConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    globalSetup: ['tests/setup/content-store.ts'],
  },
})
