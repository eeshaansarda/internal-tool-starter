import type { Metadata } from 'next'
import Link from 'next/link'
import { filtersSchema } from '@/features/requests/schema'
import { countByStatus, listRequests } from '@/features/requests/server/queries'
import { RequestsFilters } from '@/features/requests/ui/requests-filters'
import { RequestsTable } from '@/features/requests/ui/requests-table'
import { StatusChart } from '@/features/requests/ui/status-chart'
import { pageUser } from '@/server/auth/current-user'

export const metadata: Metadata = { title: 'Requests' }

export default async function RequestsPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | undefined>>
}): Promise<React.JSX.Element> {
  const user = await pageUser('requests:read', '/requests')
  const params = await searchParams
  const parsed = filtersSchema.safeParse({
    status: params.status === '' ? undefined : params.status,
    q: params.q
  })
  const filters = parsed.success ? parsed.data : {}
  const [rows, counts] = await Promise.all([listRequests(filters), countByStatus()])
  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Requests</h1>
        {user.permissions.includes('requests:write') ? (
          <Link
            className="inline-flex h-(--control-height,30px) items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground"
            href="/requests/new"
          >
            New request
          </Link>
        ) : null}
      </header>
      <StatusChart counts={counts} />
      <RequestsFilters initial={filters} />
      <RequestsTable rows={rows} />
    </div>
  )
}
