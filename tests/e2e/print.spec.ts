import { expect, test } from '@playwright/test'

// Printed, or saved as a PDF, the homepage is a résumé.

test('printing the homepage opens every job and swaps the buttons for contact details', async ({
  page,
}) => {
  await page.goto('/')
  await page.emulateMedia({ media: 'print' })

  const header = page.getByRole('banner')
  await expect(header.getByText('deshpandemayank5@gmail.com')).toBeVisible()
  await expect(header.getByRole('button', { name: /command palette/i })).toBeHidden()
  await expect(header.getByRole('link', { name: 'Resume' })).toBeHidden()

  for (const job of await page.locator('details.job').all()) {
    await expect(job.locator('.more')).toBeVisible()
  }
})

test('on paper the page is black on white, whatever the screen was', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'))
  await page.goto('/')
  await page.emulateMedia({ media: 'print' })
  const colours = await page.evaluate(() => {
    const body = getComputedStyle(document.body)
    return [body.backgroundColor, body.color]
  })
  expect(colours).toEqual(['rgb(255, 255, 255)', 'rgb(0, 0, 0)'])
})
