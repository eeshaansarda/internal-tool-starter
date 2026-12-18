import { forbidden, redirect } from 'next/navigation'
import { features } from '@/features/registry'
import { getCurrentUser } from '@/server/auth/current-user'

export default async function HomePage(): Promise<never> {
  const user = await getCurrentUser()
  if (!user) redirect('/login')
  const first = features.find((feature) => user.permissions.includes(feature.permission))
  if (!first) forbidden()
  redirect(first.href)
}
