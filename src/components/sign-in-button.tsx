'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'

export function SignInButton({ returnTo }: { returnTo: string }): React.JSX.Element {
  const [failed, setFailed] = useState(false)
  return (
    <div className="flex flex-col gap-2">
      <Button
        onClick={() => {
          setFailed(false)
          void authClient.signIn
            .social({ provider: 'oidc', callbackURL: returnTo, errorCallbackURL: '/login' })
            .then(({ error }) => {
              if (error) setFailed(true)
            })
        }}
      >
        Sign in with your work account
      </Button>
      {failed ? (
        <p className="text-sm text-destructive" role="alert">
          Sign-in could not start. Ask the person who runs this tool to check the sign-in settings.
        </p>
      ) : null}
    </div>
  )
}
