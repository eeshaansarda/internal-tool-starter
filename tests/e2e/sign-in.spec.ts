import { expect, test } from '@playwright/test'
import { actAs } from '../support/identity'

test.describe('sign-in journeys', () => {
  test('a signed-out visitor is sent to sign in and comes back to the page they asked for', async ({
    browser
  }) => {
    const context = await browser.newContext({ storageState: { cookies: [], origins: [] } })
    const page = await context.newPage()
    await actAs('ann@acme.test')
    await page.goto('/requests/new')
    await expect(page).toHaveURL(/\/login\?next=%2Frequests%2Fnew$/)
    await page.getByRole('button', { name: 'Sign in with your work account' }).click()
    await expect(page).toHaveURL(/\/requests\/new$/)
    await expect(page.getByRole('heading', { name: 'New request' })).toBeVisible()
    await context.close()
  })

  test('a first sign-in has no roles, so the person sees the refused page, not the login page', async ({
    browser
  }) => {
    const context = await browser.newContext({ storageState: { cookies: [], origins: [] } })
    const page = await context.newPage()
    await actAs('newcomer@acme.test')
    await page.goto('/requests')
    await page.getByRole('button', { name: 'Sign in with your work account' }).click()
    await expect(page.getByRole('heading', { name: 'You do not have access' })).toBeVisible()
    const response = await page.request.get('/api/requests')
    expect(response.status()).toBe(403)
    await context.close()
  })

  test('an account outside the allowed domains is refused with a message', async ({ browser }) => {
    const context = await browser.newContext({ storageState: { cookies: [], origins: [] } })
    const page = await context.newPage()
    await actAs('mallory@evil.test')
    await page.goto('/requests')
    await page.getByRole('button', { name: 'Sign in with your work account' }).click()
    await expect(page.getByText('allowed company domains')).toBeVisible()
    expect((await page.request.get('/api/requests')).status()).toBe(401)
    await context.close()
  })

  test('signing out returns to the sign-in page', async ({ page }) => {
    await actAs('ann@acme.test')
    await page.goto('/requests')
    await page.getByRole('button', { name: 'Sign out' }).click()
    await expect(page).toHaveURL(/\/login/)
  })

  test('an admin gives a person a role and their next page load works', async ({
    browser,
    page
  }) => {
    const context = await browser.newContext({ storageState: { cookies: [], origins: [] } })
    const newcomer = await context.newPage()
    await actAs('rowan@acme.test')
    await newcomer.goto('/requests')
    await newcomer.getByRole('button', { name: 'Sign in with your work account' }).click()
    await expect(newcomer.getByRole('heading', { name: 'You do not have access' })).toBeVisible()

    await page.goto('/admin/users')
    const row = page.getByRole('row', { name: /rowan@acme.test/ })
    await row.getByLabel('viewer').check()
    await row.getByRole('button', { name: 'Save' }).click()
    await expect(row.getByLabel('viewer')).toBeChecked()

    await newcomer.goto('/requests')
    await expect(newcomer.getByRole('heading', { name: 'Requests', level: 1 })).toBeVisible()
    await expect(newcomer.getByRole('link', { name: 'New request' })).toBeHidden()
    expect((await newcomer.request.get('/admin/users')).status()).toBe(403)
    await context.close()
  })
})
