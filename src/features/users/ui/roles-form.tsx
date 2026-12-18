'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ROLES, type Role } from '@/lib/permissions'
import { setRolesAction } from '../actions'

export function RolesForm({ email, roles }: { email: string; roles: Role[] }): React.JSX.Element {
  const router = useRouter()
  const [selected, setSelected] = useState<Role[]>(roles)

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
        void setRolesAction({ email, roles: selected }).then(() => {
          router.refresh()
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
    </form>
  )
}
