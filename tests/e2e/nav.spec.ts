import { expect, test } from '@playwright/test'

test('nothing scrolls sideways at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  for (const path of [
    '/',
    '/blog',
    '/blog/multi-agent-rl-traffic-management',
    '/blog/tags/ai',
    '/archive',
  ]) {
    await page.goto(path)
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(width, path).toBeLessThanOrEqual(360)
  }
})

test('the skip link is the first tab stop and lands on the content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no tab key on a phone')
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main$/)
})

test('the anchors the old site handed out still land somewhere', async ({ page }) => {
  for (const hash of ['#about', '#jobs', '#projects', '#publications', '#contact']) {
    await page.goto(`/${hash}`)
    // Scrolling is smooth, so the jump to the anchor lands a moment after load.
    await expect
      .poll(() => page.evaluate(() => window.scrollY), { message: hash })
      .toBeGreaterThan(0)
  }
})

test('the name in the corner is written properly', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.getByRole('banner').getByRole('link', { name: 'Mayank Deshpande', exact: true }),
  ).toBeVisible()
})

test('a job opens into its write-up and closes again', async ({ page }) => {
  await page.goto('/')
  const job = page.locator('[data-job="contoro-robotics"]')
  const writeUp = job.locator('.more')
  await expect(job.locator('summary img')).toBeVisible()
  await expect(writeUp).toBeHidden()
  await job.locator('summary').click()
  await expect(writeUp).toBeVisible()
  await expect(writeUp.getByRole('link', { name: /contoro\.com/ })).toBeVisible()
  await job.locator('summary').click()
  await expect(writeUp).toBeHidden()
})

test('a job line that wraps lines up under the company name, not the logo', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await page.goto('/')
  // Measure in the real font: the fallback wraps in different places.
  await page.evaluate(async () => {
    await document.fonts.ready
  })
  const rows = await page.locator('[data-job] .what').evaluateAll((whats) =>
    whats.map((what) => {
      const left = (selector: string) =>
        what.querySelector(selector)?.getBoundingClientRect().left ?? Number.NaN
      const role = what.querySelector('.role')
      const rects = role ? [...role.getClientRects()].filter((rect) => rect.width > 0) : []
      return {
        edge: Math.round(what.getBoundingClientRect().left),
        logo: Math.round(left('.logo')),
        company: Math.round(left('.company')),
        lines: rects.map((rect) => Math.round(rect.left)),
      }
    }),
  )
  // The first line still starts with the logo, at the row's edge.
  for (const row of rows) {
    expect(Math.abs(row.logo - row.edge)).toBeLessThanOrEqual(1)
  }
  const wrapped = rows.filter((row) => row.lines.length > 1)
  // At 360px some role always runs onto a second line; without one this proves nothing.
  expect(wrapped.length).toBeGreaterThan(0)
  for (const row of wrapped) {
    for (const left of row.lines.slice(1)) {
      expect(Math.abs(left - row.company)).toBeLessThanOrEqual(1)
    }
  }
})

test('a project shows its cover when you hover it on a wide screen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no hover on a phone, so no preview either')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const row = page.locator('.project', { hasText: 'Structure from Motion' })
  const preview = row.locator('.preview')
  await expect.poll(() => preview.evaluate((el) => getComputedStyle(el).opacity)).toBe('0')
  await row.getByRole('link').hover()
  await expect.poll(() => preview.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
})

test('a post shows its figure when you hover it on a wide screen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no hover on a phone, so no preview either')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const row = page.locator('#writing .post', { hasText: 'Traffic Management' })
  const preview = row.locator('.preview')
  await expect.poll(() => preview.evaluate((el) => getComputedStyle(el).opacity)).toBe('0')
  await row.getByRole('link').hover()
  await expect.poll(() => preview.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
})

test('the project list ends in a link to every project', async ({ page }) => {
  await page.goto('/')
  await page
    .locator('#projects')
    .getByRole('link', { name: /^All \d+ projects$/ })
    .click()
  await expect(page).toHaveURL(/\/archive\/?$/)
})
