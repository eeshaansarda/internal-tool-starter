'use client'

import { useRouter } from 'next/navigation'
import { Select } from '@/components/ui/select'
import { STATUS_LABELS, STATUSES } from '../schema'
import { updateStatusAction } from '../actions'

export function StatusSelect({
  id,
  status
}: {
  id: number
  status: (typeof STATUSES)[number]
}): React.JSX.Element {
  const router = useRouter()
  return (
    <Select
      aria-label="Change status"
      className="w-40"
      value={status}
      onChange={(event) => {
        void updateStatusAction(id, event.target.value).then(() => {
          router.refresh()
        })
      }}
    >
      {STATUSES.map((value) => (
        <option key={value} value={value}>
          {STATUS_LABELS[value]}
        </option>
      ))}
    </Select>
  )
}
