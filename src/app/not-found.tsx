import Link from 'next/link'

export default function NotFound(): React.JSX.Element {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-3 p-6">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <Link className="text-sm underline" href="/requests">
        Back to the start
      </Link>
    </main>
  )
}
