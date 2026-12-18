'use client'

import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'

export function SignOutButton(): React.JSX.Element {
  return (
    <Button
      variant="outline"
      onClick={() => {
        void authClient.signOut().then(({ data }) => {
          window.location.assign(data?.redirect && data.url ? data.url : '/login')
        })
      }}
    >
      Sign out
    </Button>
  )
}
