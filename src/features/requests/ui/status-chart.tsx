'use client'

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { STATUS_LABELS, type STATUSES } from '../schema'

const FILLS = {
  open: 'var(--chart-1)',
  in_progress: 'var(--chart-2)',
  done: 'var(--chart-3)',
  rejected: 'var(--chart-5)'
} as const

export function StatusChart({
  counts
}: {
  counts: { status: (typeof STATUSES)[number]; total: number }[]
}): React.JSX.Element {
  const data = counts.map((count) => ({
    name: STATUS_LABELS[count.status],
    total: count.total,
    fill: FILLS[count.status]
  }))
  return (
    <figure aria-label="Requests by status" className="h-48 w-full max-w-xl">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }} />
          <YAxis
            allowDecimals={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
            width={28}
          />
          <Bar dataKey="total" radius={2} />
        </BarChart>
      </ResponsiveContainer>
    </figure>
  )
}
