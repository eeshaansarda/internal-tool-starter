import { SignOutButton } from '@/components/sign-out-button'

export default function Forbidden(): React.JSX.Element {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-3 p-6">
      <h1 className="text-xl font-semibold">You do not have access</h1>
      <p className="text-sm text-muted-foreground">
        Your account is signed in but has no role that allows this page. Ask an admin of this tool
        to give you a role.
      </p>
      <div>
        <SignOutButton />
      </div>
    </main>
  )
}
