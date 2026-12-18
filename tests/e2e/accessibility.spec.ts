import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const SCREENS = [
  { name: 'requests', path: '/requests' },
  { name: 'new-request', path: '/requests/new' },
  { name: 'request-detail', path: '/requests/1' },
  { name: 'people', path: '/admin/users' }
]

for (const screen of SCREENS) {
  test(`${screen.name} has no WCAG A or AA violations and a saved screenshot`, async ({ page }) => {
    await page.goto(screen.path)
    await expect(page.getByRole('main')).toBeVisible()
    const scan = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(scan.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([])
    await page.screenshot({ path: `screenshots/${screen.name}.png`, fullPage: true })
  })
}

test('the sign-in page has no WCAG A or AA violations', async ({ browser }) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } })
  const page = await context.newPage()
  await page.goto('/login')
  const scan = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(scan.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([])
  await context.close()
})
