import Link from 'next/link'

export default function Unauthorized(): React.JSX.Element {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-3 p-6">
      <h1 className="text-xl font-semibold">Sign in required</h1>
      <p className="text-sm text-muted-foreground">You need to sign in to see this page.</p>
      <Link className="text-sm underline" href="/login">
        Go to sign in
      </Link>
    </main>
  )
}
