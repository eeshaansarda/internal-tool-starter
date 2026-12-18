import { z } from 'zod'

export const STATUSES = ['open', 'in_progress', 'done', 'rejected'] as const
export const PRIORITIES = ['low', 'normal', 'high'] as const

export const STATUS_LABELS: Record<(typeof STATUSES)[number], string> = {
  open: 'Open',
  in_progress: 'In progress',
  done: 'Done',
  rejected: 'Rejected'
}

export const PRIORITY_LABELS: Record<(typeof PRIORITIES)[number], string> = {
  low: 'Low',
  normal: 'Normal',
  high: 'High'
}

export const requestInputSchema = z.object({
  title: z.string().trim().min(3, 'Give the request a title of at least 3 characters'),
  description: z.string().trim().max(2000, 'Keep the description under 2000 characters'),
  priority: z.enum(PRIORITIES)
})

export type RequestInput = z.infer<typeof requestInputSchema>

export const requestSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  status: z.enum(STATUSES),
  priority: z.enum(PRIORITIES),
  requester: z.string(),
  createdAt: z.string()
})

export type TrackerRequest = z.infer<typeof requestSchema>

export const filtersSchema = z.object({
  status: z.enum(STATUSES).optional(),
  q: z.string().trim().max(100).optional()
})

export type RequestFilters = z.infer<typeof filtersSchema>
