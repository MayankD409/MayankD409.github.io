// Renders public/og.png, the card LinkedIn, X and iMessage show when someone
// shares a link to the site: the mark, the name, and the intro's first line
// in the same two greys. Colours come from tokens.css and the font from
// src/assets/fonts, so the card can't drift from the site.
// Run it again whenever any of those change: node scripts/og.mjs
import { readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { site } from '../src/site.ts'

const tokens = await readFile('src/styles/tokens.css', 'utf8')
const light = tokens.slice(tokens.indexOf(':root'), tokens.indexOf('[data-theme'))

function token(name) {
  const match = light.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))
  if (!match) {
    throw new Error(`tokens.css has no light --${name}`)
  }
  return match[1]
}

const font = await readFile('src/assets/fonts/instrument-sans-latin.woff2')
const mark = (await readFile('src/components/nav/Mark.astro', 'utf8')).match(/d="([^"]+)"/)[1]

const html = `<!doctype html>
<html>
<head>
<style>
  @font-face {
    font-family: 'Instrument Sans';
    src: url(data:font/woff2;base64,${font.toString('base64')}) format('woff2');
    font-weight: 400 700;
  }
  body {
    margin: 0;
    width: 1200px;
    height: 630px;
    box-sizing: border-box;
    padding: 72px 80px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: ${token('bg')};
    color: ${token('fg')};
    font-family: 'Instrument Sans', sans-serif;
  }
  .who { display: flex; align-items: center; gap: 20px; font-size: 28px; line-height: 1.35; }
  .who b { display: block; font-weight: 500; }
  .grey { color: ${token('muted')}; }
  .line { margin: 0; max-width: 960px; font-size: 52px; line-height: 1.18; letter-spacing: -0.02em; }
  .line span { color: ${token('fg')}; }
  .url { margin: 0; font-size: 26px; }
</style>
</head>
<body>
  <div class="who">
    <svg width="64" height="64" viewBox="0 0 28 28" fill="none">
      <path d="${mark}" stroke="${token('fg')}" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="0 2.75"/>
      <g fill="${token('muted')}"><circle cx="26.5" cy="3.5" r="0.8"/><circle cx="1.8" cy="24.5" r="0.8"/><circle cx="20.5" cy="26.8" r="0.8"/></g>
    </svg>
    <div><b>${site.name}</b><span class="grey">${site.roleLine}</span></div>
  </div>
  <p class="line grey">I build the stack that lets robots <span>actually see what they’re picking up</span>.</p>
  <p class="url grey">${new URL(site.url).host}</p>
</body>
</html>`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(html)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: 'public/og.png' })
await browser.close()
console.log('wrote public/og.png')
