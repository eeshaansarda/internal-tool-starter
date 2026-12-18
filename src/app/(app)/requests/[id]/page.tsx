import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import { PRIORITY_LABELS } from '@/features/requests/schema'
import { getRequest } from '@/features/requests/server/queries'
import { StatusBadge } from '@/features/requests/ui/status-badge'
import { StatusSelect } from '@/features/requests/ui/status-select'
import { pageUser } from '@/server/auth/current-user'

export const metadata: Metadata = { title: 'Request' }

export default async function RequestPage({
  params
}: {
  params: Promise<{ id: string }>
}): Promise<React.JSX.Element> {
  const { id: rawId } = await params
  const user = await pageUser('requests:read', `/requests/${rawId}`)
  const id = z.coerce.number().int().positive().safeParse(rawId)
  const found = id.success ? await getRequest(id.data) : null
  if (!found) notFound()
  return (
    <article className="flex max-w-xl flex-col gap-4">
      <h1 className="text-xl font-semibold">{found.title}</h1>
      <p className="text-sm">{found.description || 'No description.'}</p>
      <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
        <dt className="text-muted-foreground">Status</dt>
        <dd>
          {user.permissions.includes('requests:write') ? (
            <StatusSelect id={found.id} status={found.status} />
          ) : (
            <StatusBadge status={found.status} />
          )}
        </dd>
        <dt className="text-muted-foreground">Priority</dt>
        <dd>{PRIORITY_LABELS[found.priority]}</dd>
        <dt className="text-muted-foreground">Requester</dt>
        <dd>{found.requester}</dd>
        <dt className="text-muted-foreground">Created</dt>
        <dd>{found.createdAt}</dd>
      </dl>
    </article>
  )
}
