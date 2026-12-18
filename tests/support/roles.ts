import { expect, type Page } from '@playwright/test'

export async function saveRoles(
  admin: Page,
  email: string,
  change: { check?: string[]; uncheck?: string[] }
): Promise<void> {
  await admin.goto('/admin/users')
  const row = admin.getByRole('row', { name: new RegExp(email) })
  for (const role of change.check ?? []) await row.getByLabel(role).check()
  for (const role of change.uncheck ?? []) await row.getByLabel(role).uncheck()
  const saved = admin.waitForResponse(
    (response) => response.request().method() === 'POST' && response.url().endsWith('/admin/users')
  )
  await row.getByRole('button', { name: 'Save' }).click()
  await saved
  await admin.reload()
  const stored = admin.getByRole('row', { name: new RegExp(email) })
  for (const role of change.check ?? []) await expect(stored.getByLabel(role)).toBeChecked()
  for (const role of change.uncheck ?? []) await expect(stored.getByLabel(role)).not.toBeChecked()
}
