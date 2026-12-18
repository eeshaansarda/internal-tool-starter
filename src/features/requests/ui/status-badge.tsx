import { Badge } from '@/components/ui/badge'
import { STATUS_LABELS, type STATUSES } from '../schema'

const TONES = {
  open: 'info',
  in_progress: 'warning',
  done: 'success',
  rejected: 'neutral'
} as const

export function StatusBadge({ status }: { status: (typeof STATUSES)[number] }): React.JSX.Element {
  return <Badge tone={TONES[status]}>{STATUS_LABELS[status]}</Badge>
}
