import { expect, test } from '@playwright/test'

test('the nav marks the section in view', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => {
    document.getElementById('projects')?.scrollIntoView({ block: 'center' })
  })
  const current = page.locator('[data-nav-link][aria-current="location"]')
  await expect(current.first()).toHaveText('Projects')
})

test('section links sit at the bottom on a phone, inline on a desktop', async ({
  page,
  isMobile,
}) => {
  await page.goto('/')
  const bottomBar = page.getByRole('navigation', { name: 'Sections' })
  const inlineLinks = page.getByRole('navigation', { name: 'Main' }).locator('.links')
  if (isMobile) {
    await expect(bottomBar).toBeVisible()
    await expect(inlineLinks).toBeHidden()
  } else {
    await expect(bottomBar).toBeHidden()
    await expect(inlineLinks).toBeVisible()
  }
})

test('nothing scrolls sideways at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  for (const path of ['/', '/blog', '/blog/multi-agent-rl-traffic-management', '/archive']) {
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
  await expect(job.locator('img')).toBeVisible()
  await expect(writeUp).toBeHidden()
  await job.locator('summary').click()
  await expect(writeUp).toBeVisible()
  await expect(writeUp.getByRole('link', { name: /contoro\.com/ })).toBeVisible()
  await job.locator('summary').click()
  await expect(writeUp).toBeHidden()
})

test('show all projects reveals the rest', async ({ page }) => {
  await page.goto('/')
  const rows = page.locator('#more-projects')
  await expect(rows).toBeHidden()
  await page.getByRole('button', { name: 'Show all projects' }).click()
  await expect(rows).toBeVisible()
  await expect(page.getByRole('button', { name: 'Show fewer' })).toBeVisible()
})
