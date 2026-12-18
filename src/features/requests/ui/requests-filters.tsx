'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useDebouncedCallback } from '@/platform/use-debounced-callback'
import { STATUS_LABELS, STATUSES, type RequestFilters } from '../schema'

function addressFor(pathname: string, filters: RequestFilters): string {
  const params = new URLSearchParams()
  if (filters.status) params.set('status', filters.status)
  if (filters.q) params.set('q', filters.q)
  const query = params.toString()
  return query === '' ? pathname : `${pathname}?${query}`
}

export function RequestsFilters({ initial }: { initial: RequestFilters }): React.JSX.Element {
  const router = useRouter()
  const pathname = usePathname()
  const [text, setText] = useState(initial.q ?? '')
  const [status, setStatus] = useState(initial.status)
  const go = useDebouncedCallback((filters: RequestFilters) => {
    router.replace(addressFor(pathname, filters))
  }, 300)

  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
        Search
        <Input
          aria-label="Search requests"
          className="w-64"
          placeholder="Title or requester"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            go({ ...(status ? { status } : {}), q: event.target.value })
          }}
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-muted-foreground">
        Status
        <Select
          aria-label="Filter by status"
          className="w-40"
          value={status ?? ''}
          onChange={(event) => {
            const next = STATUSES.find((value) => value === event.target.value)
            setStatus(next)
            go({ ...(next ? { status: next } : {}), q: text })
          }}
        >
          <option value="">All statuses</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {STATUS_LABELS[value]}
            </option>
          ))}
        </Select>
      </label>
    </div>
  )
}
