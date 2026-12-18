'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { ROLES } from '@/lib/permissions'
import { requirePermission } from '@/server/auth/current-user'
import { setRoles } from '@/server/auth/users'

const input = z.object({ email: z.email(), roles: z.array(z.enum(ROLES)) })

export type SaveResult = { ok: true } | { ok: false; message: string }

export async function setRolesAction(value: unknown): Promise<SaveResult> {
  await requirePermission('users:manage')
  const parsed = input.parse(value)
  if (!(await setRoles(parsed.email, parsed.roles))) {
    return {
      ok: false,
      message: 'There must always be at least one admin, so the last admin cannot be removed.'
    }
  }
  revalidatePath('/admin/users')
  return { ok: true }
}
