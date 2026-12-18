'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ROLES, type Role } from '@/lib/permissions'
import { setRolesAction } from '../actions'

export function RolesForm({ email, roles }: { email: string; roles: Role[] }): React.JSX.Element {
  const router = useRouter()
  const [selected, setSelected] = useState<Role[]>(roles)
  const [failure, setFailure] = useState<string | null>(null)

  function toggle(role: Role): void {
    setSelected((current) =>
      current.includes(role) ? current.filter((value) => value !== role) : [...current, role]
    )
  }

  return (
    <form
      className="flex items-center gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        setFailure(null)
        setRolesAction({ email, roles: selected })
          .then((result) => {
            if (result.ok) router.refresh()
            else {
              setFailure(result.message)
              setSelected(roles)
            }
          })
          .catch(() => {
            setFailure('The roles could not be saved. Try again.')
            setSelected(roles)
          })
      }}
    >
      {ROLES.map((role) => (
        <label key={role} className="flex items-center gap-1 text-sm">
          <input
            type="checkbox"
            checked={selected.includes(role)}
            onChange={() => {
              toggle(role)
            }}
          />
          {role}
        </label>
      ))}
      <Button type="submit" variant="outline">
        Save
      </Button>
      {failure ? (
        <p className="text-sm text-destructive" role="alert">
          {failure}
        </p>
      ) : null}
    </form>
  )
}
