import { expect, test, type Browser } from '@playwright/test'
import { BUMP_MS } from '../../src/lib/favicon-bump'

// The favicon is the Memoji, and when a page opens it gives a fist bump: for
// about a second a script swaps drawn frames into the icon links, then puts the
// files back. Everything else runs with motion off (see playwright.config.ts),
// so this file asks for motion explicitly, both ways.

declare global {
  interface Window {
    iconHrefs: string[]
  }
}

const files = ['/favicon.ico', '/favicon.png']

// Runs before the page's own scripts and writes down every href an icon link gets.
function recordIconHrefs() {
  window.iconHrefs = []
  new MutationObserver((records) => {
    for (const { target } of records) {
      if (target instanceof HTMLLinkElement && target.rel === 'icon') {
        window.iconHrefs.push(target.getAttribute('href') ?? '')
      }
    }
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ['href'] })
}

async function open(browser: Browser, reducedMotion: 'reduce' | 'no-preference') {
  const context = await browser.newContext({ reducedMotion })
  const page = await context.newPage()
  await page.addInitScript(recordIconHrefs)
  await page.goto('/')
  return { context, page }
}

const iconLinks = (page: Awaited<ReturnType<typeof open>>['page']) =>
  page
    .locator('link[rel="icon"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')))

test('the favicon gives a fist bump, then goes back to its files', async ({ browser }) => {
  const { context, page } = await open(browser, 'no-preference')

  await expect
    .poll(() =>
      page.evaluate(() => window.iconHrefs.some((href) => href.startsWith('data:image/png'))),
    )
    .toBe(true)
  await expect.poll(() => iconLinks(page)).toEqual(files)
  expect((await page.evaluate(() => window.iconHrefs)).slice(-files.length)).toEqual(files)

  await context.close()
})

test('and stays still for anyone who asks for less motion', async ({ browser }) => {
  const { context, page } = await open(browser, 'reduce')

  await page.waitForTimeout(BUMP_MS + 300)
  expect(await page.evaluate(() => window.iconHrefs)).toEqual([])
  expect(await iconLinks(page)).toEqual(files)

  await context.close()
})
