'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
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
  const [failure, setFailure] = useState<string | null>(null)
  return (
    <>
      <Select
        aria-label="Change status"
        className="w-40"
        value={status}
        onChange={(event) => {
          setFailure(null)
          updateStatusAction(id, event.target.value)
            .then(() => {
              router.refresh()
            })
            .catch(() => {
              setFailure('The status could not be saved. Try again.')
            })
        }}
      >
        {STATUSES.map((value) => (
          <option key={value} value={value}>
            {STATUS_LABELS[value]}
          </option>
        ))}
      </Select>
      {failure ? (
        <p className="text-sm text-destructive" role="alert">
          {failure}
        </p>
      ) : null}
    </>
  )
}
