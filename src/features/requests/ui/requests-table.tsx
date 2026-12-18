'use client'

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState
} from '@tanstack/react-table'
import Link from 'next/link'
import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow
} from '@/components/ui/table'
import { PRIORITY_LABELS, type TrackerRequest } from '../schema'
import { StatusBadge } from './status-badge'

const column = createColumnHelper<TrackerRequest>()

const columns = [
  column.accessor('title', {
    header: 'Title',
    cell: (info) => (
      <Link
        className="font-medium underline-offset-2 hover:underline"
        href={`/requests/${String(info.row.original.id)}`}
      >
        {info.getValue()}
      </Link>
    )
  }),
  column.accessor('status', {
    header: 'Status',
    cell: (info) => <StatusBadge status={info.getValue()} />
  }),
  column.accessor('priority', {
    header: 'Priority',
    cell: (info) => PRIORITY_LABELS[info.getValue()]
  }),
  column.accessor('requester', { header: 'Requester' }),
  column.accessor('createdAt', { header: 'Created' })
]

export function RequestsTable({ rows }: { rows: TrackerRequest[] }): React.JSX.Element {
  const [sorting, setSorting] = useState<SortingState>([])
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table is the data table library shadcn documents
  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel()
  })

  if (rows.length === 0) {
    return <p className="py-6 text-sm text-muted-foreground">No requests match these filters.</p>
  }

  return (
    <Table>
      <TableHead>
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id}>
            {group.headers.map((header) => (
              <TableHeaderCell
                key={header.id}
                aria-sort={
                  { asc: 'ascending', desc: 'descending', false: 'none' }[
                    String(header.column.getIsSorted())
                  ] as 'ascending' | 'descending' | 'none'
                }
              >
                <button
                  className="cursor-pointer font-semibold"
                  type="button"
                  onClick={header.column.getToggleSortingHandler()}
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </button>
              </TableHeaderCell>
            ))}
          </TableRow>
        ))}
      </TableHead>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
