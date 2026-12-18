import { AppShell } from '@/components/app-shell'
import { getCurrentUser } from '@/server/auth/current-user'

export default async function AppLayout({
  children
}: {
  children: React.ReactNode
}): Promise<React.JSX.Element> {
  const user = await getCurrentUser()
  return user ? <AppShell user={user}>{children}</AppShell> : <>{children}</>
}
