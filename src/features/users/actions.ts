'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { ROLES } from '@/lib/permissions'
import { requirePermission } from '@/server/auth/current-user'
import { setRoles } from '@/server/auth/users'

const input = z.object({ email: z.email(), roles: z.array(z.enum(ROLES)) })

export async function setRolesAction(value: unknown): Promise<void> {
  await requirePermission('users:manage')
  const parsed = input.parse(value)
  await setRoles(parsed.email, parsed.roles)
  revalidatePath('/admin/users')
}
