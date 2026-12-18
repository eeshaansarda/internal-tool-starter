import Link from 'next/link'
import { features } from '@/features/registry'
import type { Permission } from '@/lib/permissions'
import { SignOutButton } from './sign-out-button'

export function AppShell({
  user,
  children
}: {
  user: { email: string; permissions: Permission[] }
  children: React.ReactNode
}): React.JSX.Element {
  const visible = features.filter((feature) => user.permissions.includes(feature.permission))
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-(--sidebar-width,208px) shrink-0 flex-col gap-4 border-r border-border p-3">
        <p className="px-2 text-sm font-semibold">Internal tool</p>
        <nav aria-label="Main" className="flex flex-col gap-0.5">
          {visible.map((feature) => (
            <Link
              key={feature.id}
              className="flex h-(--control-height,30px) items-center gap-2 rounded-md px-2 text-sm hover:bg-muted"
              href={feature.href}
            >
              <feature.icon aria-hidden className="size-4" />
              {feature.title}
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2 px-2 text-xs text-muted-foreground">
          <span>{user.email}</span>
          <SignOutButton />
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-(--page-gutter,24px)">{children}</main>
    </div>
  )
}
