import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { SignInButton } from '@/components/sign-in-button'
import { safeReturnPath } from '@/lib/safe-path'
import { getCurrentUser } from '@/server/auth/current-user'

export const metadata: Metadata = { title: 'Sign in' }

const MESSAGES: Record<string, string> = {
  email_domain_not_allowed:
    'That email address is not on this tool’s list of allowed company domains.',
  email_not_verified: 'Your work account has not verified its email address yet.'
}

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ next?: string; error?: string }>
}): Promise<React.JSX.Element> {
  const { next, error } = await searchParams
  const returnTo = safeReturnPath(next)
  if (await getCurrentUser()) redirect(returnTo)
  const message = error ? (MESSAGES[error] ?? 'Sign-in did not complete. Try again.') : null
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-xl font-semibold">Sign in</h1>
      <p className="text-sm text-muted-foreground">Use your company account to open this tool.</p>
      {message ? (
        <p className="text-sm text-destructive" role="alert">
          {message}
        </p>
      ) : null}
      <SignInButton returnTo={returnTo} />
    </main>
  )
}
