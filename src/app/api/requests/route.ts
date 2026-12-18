import { filtersSchema, requestInputSchema } from '@/features/requests/schema'
import { insertRequest, listRequests } from '@/features/requests/server/queries'
import { requirePermission } from '@/server/auth/current-user'
import { respond } from '@/server/auth/route'

export async function GET(request: Request): Promise<Response> {
  return respond(async () => {
    await requirePermission('requests:read')
    const params = new URL(request.url).searchParams
    const filters = filtersSchema.parse({
      status: params.get('status') ?? undefined,
      q: params.get('q') ?? undefined
    })
    return listRequests(filters)
  })
}

export async function POST(request: Request): Promise<Response> {
  return respond(async () => {
    const user = await requirePermission('requests:write')
    const input = requestInputSchema.parse(await request.json())
    return { id: await insertRequest(input, user.email) }
  }, 201)
}
