'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { requirePermission } from '@/server/auth/current-user'
import { requestInputSchema, STATUSES } from './schema'
import { insertRequest, updateRequestStatus } from './server/queries'

export async function createRequestAction(input: unknown): Promise<{ id: number }> {
  const user = await requirePermission('requests:write')
  const parsed = requestInputSchema.parse(input)
  const id = await insertRequest(parsed, user.email)
  revalidatePath('/requests')
  return { id }
}

export async function updateStatusAction(id: unknown, status: unknown): Promise<void> {
  await requirePermission('requests:write')
  await updateRequestStatus(z.number().int().parse(id), z.enum(STATUSES).parse(status))
  revalidatePath('/requests')
}
