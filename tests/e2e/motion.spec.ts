import { expect, test, type Browser } from '@playwright/test'

// The one bit of motion on the site: the page's blocks fade up in order on
// first load. Everything else runs with motion off (see playwright.config.ts),
// so this file asks for it explicitly, both ways.

async function riseAnimation(browser: Browser, reducedMotion: 'reduce' | 'no-preference') {
  const context = await browser.newContext({ reducedMotion })
  const page = await context.newPage()
  await page.goto('/')
  const name = await page
    .locator('#experience')
    .evaluate((section) => getComputedStyle(section).animationName)
  await context.close()
  return name
}

test('the page fades in on load', async ({ browser }) => {
  expect(await riseAnimation(browser, 'no-preference')).toBe('rise')
})

test('and stays still for anyone who asks for less motion', async ({ browser }) => {
  expect(await riseAnimation(browser, 'reduce')).toBe('none')
})
