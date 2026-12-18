import { requirePermission } from '@/server/auth/current-user'
import { respond } from '@/server/auth/route'
import { listUsers } from '@/server/auth/users'

export async function GET(): Promise<Response> {
  return respond(async () => {
    await requirePermission('users:manage')
    return listUsers()
  })
}
