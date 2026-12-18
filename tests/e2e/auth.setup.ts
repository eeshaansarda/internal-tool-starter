import { expect, test as setup } from '@playwright/test'
import { actAs } from '../support/identity'

setup('sign in once as the admin listed in INITIAL_ADMIN_EMAILS', async ({ page }) => {
  await actAs('ann@acme.test')
  await page.goto('/requests')
  await page.getByRole('button', { name: 'Sign in with your work account' }).click()
  await expect(page.getByRole('heading', { name: 'Requests', level: 1 })).toBeVisible()
  await page.context().storageState({ path: '.data/admin-session.json' })
})
