import { expect, test } from '@playwright/test'
import { actAs } from '../support/identity'

test.describe('request tracker example', () => {
  test('lists, filters and sorts requests', async ({ page }) => {
    await page.goto('/requests')
    await expect(page.getByRole('link', { name: 'Laptop for new designer' })).toBeVisible()
    await page.getByLabel('Filter by status').selectOption('done')
    await expect(page).toHaveURL(/status=done/)
    await expect(page.getByRole('link', { name: 'Laptop for new designer' })).toBeHidden()
    await expect(page.getByRole('link', { name: 'Second monitor for finance desk' })).toBeVisible()
    await page.getByLabel('Filter by status').selectOption('')
    await page.getByLabel('Search requests').fill('badge')
    await expect(page).toHaveURL(/q=badge/)
    await expect(page.getByRole('link', { name: 'Replace broken badge reader' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Laptop for new designer' })).toBeHidden()
    await page.getByLabel('Search requests').fill('')
    await expect(page.getByRole('link', { name: 'Laptop for new designer' })).toBeVisible()
    const firstRow = page.getByRole('row').nth(1)
    await expect(firstRow).toContainText('Tablet for site visits')
    await page.getByRole('button', { name: 'Title' }).click()
    await expect(firstRow).toContainText('Docking station for hot desk')
    await page.getByRole('button', { name: 'Title' }).click()
    await expect(firstRow).toContainText('Whiteboard for planning room')
  })

  test('shows the status chart', async ({ page }) => {
    await page.goto('/requests')
    await expect(page.getByRole('figure', { name: 'Requests by status' })).toBeVisible()
  })

  test('creates a request and changes its status', async ({ page }) => {
    await page.goto('/requests/new')
    await page.getByRole('button', { name: 'Create request' }).click()
    await expect(page.getByText('Give the request a title of at least 3 characters')).toBeVisible()
    await page.getByLabel('Title').fill('Wireless keyboard for reception')
    await page.getByLabel('Priority').selectOption('high')
    await page.getByRole('button', { name: 'Create request' }).click()
    await expect(
      page.getByRole('heading', { name: 'Wireless keyboard for reception' })
    ).toBeVisible()
    await page.getByLabel('Change status').selectOption('done')
    await page.reload()
    await expect(page.getByLabel('Change status')).toHaveValue('done')
  })

  test('a viewer can read but not write, an editor can create, and bad input is refused', async ({
    browser,
    page
  }) => {
    const context = await browser.newContext({ storageState: { cookies: [], origins: [] } })
    const person = await context.newPage()
    await actAs('vera@acme.test')
    await person.goto('/')
    await person.getByRole('button', { name: 'Sign in with your work account' }).click()
    await expect(person.getByRole('heading', { name: 'You do not have access' })).toBeVisible()

    const grant = async (role: 'viewer' | 'editor'): Promise<void> => {
      await page.goto('/admin/users')
      const row = page.getByRole('row', { name: /vera@acme.test/ })
      await row.getByLabel(role).check()
      await row.getByRole('button', { name: 'Save' }).click()
      await expect(row.getByLabel(role)).toBeChecked()
    }
    const create = { title: 'Spare keyboard', description: '', priority: 'low' }

    await grant('viewer')
    expect((await person.request.get('/api/requests')).status()).toBe(200)
    expect((await person.request.post('/api/requests', { data: create })).status()).toBe(403)
    await person.goto('/requests')
    await expect(person.getByRole('link', { name: 'New request' })).toBeHidden()

    await grant('editor')
    expect((await person.request.post('/api/requests', { data: create })).status()).toBe(201)
    expect((await person.request.post('/api/requests', { data: { title: 'x' } })).status()).toBe(
      422
    )
    await context.close()
  })
})
