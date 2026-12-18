import { expect, test } from '@playwright/test'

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
})
