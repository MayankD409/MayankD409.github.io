import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

// axe on every kind of page, in both themes. This is the contrast check the
// plan asks for on every colour pair, run by a machine instead of by eye.

const pages = [
  '/',
  '/blog',
  '/blog/multi-agent-rl-traffic-management',
  '/archive',
  '/labs',
  '/labs/fund-of-one',
  '/nope',
]

for (const path of pages) {
  for (const theme of ['dark', 'light']) {
    test(`${path} passes axe in ${theme}`, async ({ page }) => {
      await page.addInitScript((chosen) => localStorage.setItem('theme', chosen), theme)
      await page.goto(path)

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()

      const violations = results.violations.map(
        (violation) =>
          `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`,
      )
      expect(violations).toEqual([])
    })
  }
}
