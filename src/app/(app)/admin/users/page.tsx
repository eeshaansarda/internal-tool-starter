import type { Metadata } from 'next'
import { RolesForm } from '@/features/users/ui/roles-form'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow
} from '@/components/ui/table'
import { pageUser } from '@/server/auth/current-user'
import { listUsers } from '@/server/auth/users'

export const metadata: Metadata = { title: 'People and roles' }

export default async function UsersPage(): Promise<React.JSX.Element> {
  await pageUser('users:manage', '/admin/users')
  const users = await listUsers()
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">People and roles</h1>
      <p className="max-w-xl text-sm text-muted-foreground">
        People appear here after their first sign-in with no roles. Give them a role to let them in.
      </p>
      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Name</TableHeaderCell>
            <TableHeaderCell>Email</TableHeaderCell>
            <TableHeaderCell>Roles</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map((person) => (
            <TableRow key={person.email}>
              <TableCell>{person.name}</TableCell>
              <TableCell>{person.email}</TableCell>
              <TableCell>
                <RolesForm email={person.email} roles={person.roles} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
