// Vitest runs Vite in "serve" mode, and in that mode Astro's content plugin
// reads the dev copy of the data store at .astro/data-store.json, which only
// `astro dev` writes. `astro sync` (run by the test script) writes the build
// copy under node_modules/.astro/. Copying one to the other is what lets the
// content tests see the real collections.
import { copyFile, mkdir } from 'node:fs/promises'

export default async function copyContentStore() {
  await mkdir('.astro', { recursive: true })
  await copyFile('node_modules/.astro/data-store.json', '.astro/data-store.json')
}
