import 'server-only'
import type { Role } from '@/lib/permissions'
import type { Env } from '@/server/env'

export function initialRolesFor(
  email: string,
  env: Pick<Env, 'INITIAL_ADMIN_EMAILS' | 'DEFAULT_VIEWER_ACCESS'>
): Role[] {
  if (env.INITIAL_ADMIN_EMAILS.includes(email.toLowerCase())) return ['admin']
  return env.DEFAULT_VIEWER_ACCESS === 'true' ? ['viewer'] : []
}
