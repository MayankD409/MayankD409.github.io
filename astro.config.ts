import { defineConfig, fontProviders } from 'astro/config'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://mayankd.me',

  // Posts can be .md or .mdx. MDX is for the ones with a live widget inside.
  // React is for the command palette, and later the lab dashboards.
  integrations: [mdx(), react()],

  // Astro 7 strips the space between inline elements by default, which turns
  // "<b>cameras</b> and <b>LiDAR</b>" into "camerasand". This keeps HTML-aware
  // whitespace handling.
  compressHTML: true,

  // Geist, self-hosted. The woff2 files live in src/assets/fonts; Astro copies
  // them into the build, writes the @font-face rules, and exposes each family
  // as the CSS variable named here. Tailwind picks those up in tokens.css.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Geist',
      cssVariable: '--font-geist-sans',
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/geist-latin.woff2'], weight: '100 900', style: 'normal' },
          {
            src: ['./src/assets/fonts/geist-latin-italic.woff2'],
            weight: '100 900',
            style: 'italic',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Geist Mono',
      cssVariable: '--font-geist-mono',
      fallbacks: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/geist-mono-latin.woff2'],
            weight: '100 900',
            style: 'normal',
          },
        ],
      },
    },
  ],

  vite: {
    plugins: [tailwindcss()],
  },
})
