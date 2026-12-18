import 'server-only'
import { z } from 'zod'
import { getDb } from '@/server/db/client'
import {
  requestSchema,
  STATUSES,
  type RequestFilters,
  type RequestInput,
  type TrackerRequest
} from '../schema'

const rowSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  status: z.enum(STATUSES),
  priority: z.enum(['low', 'normal', 'high']),
  requester: z.string(),
  created_at: z.coerce.date()
})

const COLUMNS = 'id, title, description, status, priority, requester, created_at'

function toRequest(row: unknown): TrackerRequest {
  const parsed = rowSchema.parse(row)
  return requestSchema.parse({
    ...parsed,
    createdAt: parsed.created_at.toISOString().slice(0, 10)
  })
}

export async function listRequests(filters: RequestFilters): Promise<TrackerRequest[]> {
  const db = await getDb()
  const rows = await db.query(
    `SELECT ${COLUMNS} FROM request
     WHERE ($1::text IS NULL OR status = $1)
       AND ($2::text IS NULL OR title ILIKE '%' || $2 || '%' OR requester ILIKE '%' || $2 || '%')
     ORDER BY created_at DESC, id DESC`,
    [filters.status ?? null, filters.q === '' ? null : (filters.q ?? null)]
  )
  return rows.map(toRequest)
}

export async function getRequest(id: number): Promise<TrackerRequest | null> {
  const db = await getDb()
  const rows = await db.query(`SELECT ${COLUMNS} FROM request WHERE id = $1`, [id])
  return rows[0] ? toRequest(rows[0]) : null
}

export async function countByStatus(): Promise<
  { status: (typeof STATUSES)[number]; total: number }[]
> {
  const db = await getDb()
  const rows = await db.query<{ status: string; total: string }>(
    'SELECT status, count(*)::text AS total FROM request GROUP BY status'
  )
  return STATUSES.map((status) => ({
    status,
    total: Number(rows.find((row) => row.status === status)?.total ?? 0)
  }))
}

export async function insertRequest(input: RequestInput, requester: string): Promise<number> {
  const db = await getDb()
  const rows = await db.query<{ id: number }>(
    'INSERT INTO request (title, description, priority, requester) VALUES ($1, $2, $3, $4) RETURNING id',
    [input.title, input.description, input.priority, requester]
  )
  const [row] = rows
  if (!row) throw new Error('The request was not saved.')
  return row.id
}

export async function updateRequestStatus(
  id: number,
  status: (typeof STATUSES)[number]
): Promise<void> {
  const db = await getDb()
  await db.query('UPDATE request SET status = $2 WHERE id = $1', [id, status])
}
