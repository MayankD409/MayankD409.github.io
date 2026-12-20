import { defineConfig, fontProviders } from 'astro/config'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://mayankd.me',

  // Posts can be .md or .mdx. MDX is for the ones with a live widget inside.
  // React is for the command palette, and later the lab dashboards. The
  // sitemap leaves out the redirect pages, which are noindex anyway.
  integrations: [
    mdx(),
    react(),
    sitemap({
      filter: (page) => !page.includes('/pensieve') && !page.includes('/blog-tags'),
    }),
  ],

  // URLs the old site served that no longer have a page of their own. The
  // pensieve list is the complete set from the last Gatsby build. A static
  // site can only redirect with a meta refresh, which is fine for six URLs.
  redirects: {
    '/blog-tags': '/blog',
    '/pensieve': '/blog',
    '/pensieve/tags': '/blog',
    '/pensieve/tags/ai': '/blog',
    '/pensieve/tags/machine-learning': '/blog',
    '/pensieve/tags/reinforcement-learning': '/blog',
    '/pensieve/tags/traffic-management': '/blog',
  },

  // Astro 7 strips the space between inline elements by default, which turns
  // "<b>cameras</b> and <b>LiDAR</b>" into "camerasand". This keeps HTML-aware
  // whitespace handling.
  compressHTML: true,

  // Self-hosted fonts. The woff2 files live in src/assets/fonts; Astro copies
  // them into the build, writes the @font-face rules, and exposes each family
  // as the CSS variable named here. Tailwind picks those up in tokens.css.
  // Instrument Sans is the whole site; Geist Mono only turns up in code.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Instrument Sans',
      cssVariable: '--font-instrument-sans',
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/instrument-sans-latin.woff2'],
            weight: '400 700',
            style: 'normal',
          },
          {
            src: ['./src/assets/fonts/instrument-sans-latin-italic.woff2'],
            weight: '400 700',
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
