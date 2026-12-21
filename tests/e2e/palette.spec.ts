import { expect, test, type Page } from '@playwright/test'

const dialog = (page: Page) => page.getByRole('dialog', { name: 'Command palette' })

// The palette is a client:idle island. Astro drops the `ssr` attribute from
// an island once it has hydrated, so this is the moment ⌘K starts working.
async function waitForPalette(page: Page) {
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0)
}

test('⌘K opens it, typing filters, Enter goes there', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no keyboard shortcut on a phone')
  await page.goto('/')
  await waitForPalette(page)
  await page.keyboard.press('ControlOrMeta+k')
  await expect(dialog(page)).toBeVisible()

  await page.keyboard.type('traffic')
  await expect(page.locator('[cmdk-item]').first()).toContainText('Traffic Management')

  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/blog\/multi-agent-rl-traffic-management/)
})

test('Escape closes it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no keyboard shortcut on a phone')
  await page.goto('/')
  await waitForPalette(page)
  await page.keyboard.press('ControlOrMeta+k')
  await expect(dialog(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toBeHidden()
})

test('the nav button opens it, even when clicked before the island is ready', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /command palette/i }).click()
  await expect(dialog(page)).toBeVisible()
  await expect(page.locator('[cmdk-input]')).toBeFocused()
})
