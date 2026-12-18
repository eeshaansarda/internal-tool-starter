import type { Metadata } from 'next'
import { RequestForm } from '@/features/requests/ui/request-form'
import { pageUser } from '@/server/auth/current-user'

export const metadata: Metadata = { title: 'New request' }

export default async function NewRequestPage(): Promise<React.JSX.Element> {
  await pageUser('requests:write', '/requests/new')
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">New request</h1>
      <RequestForm />
    </div>
  )
}
