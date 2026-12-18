import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type Table
} from '@tanstack/react-table'
import { useState } from 'react'

export function useSortableTable<Row, Value>(
  rows: Row[],
  columns: ColumnDef<Row, Value>[]
): Table<Row> {
  const [sorting, setSorting] = useState<SortingState>([])
  return useReactTable({
    data: rows,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel()
  })
}
