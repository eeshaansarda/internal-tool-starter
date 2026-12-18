import 'server-only'
import { z } from 'zod'
import { getDb } from '@/server/db/client'
import { isRole, ROLES, type Role } from '@/lib/permissions'

const userRow = z.object({
  email: z.string(),
  name: z.string(),
  roles: z.array(z.string()),
  created_at: z.coerce.date(),
  last_sign_in_at: z.coerce.date()
})

export interface AppUser {
  email: string
  name: string
  roles: Role[]
  createdAt: Date
  lastSignInAt: Date
}

function toUser(row: unknown): AppUser {
  const parsed = userRow.parse(row)
  return {
    email: parsed.email,
    name: parsed.name,
    roles: parsed.roles.filter(isRole),
    createdAt: parsed.created_at,
    lastSignInAt: parsed.last_sign_in_at
  }
}

export async function recordSignIn(
  email: string,
  name: string,
  initialRoles: readonly Role[]
): Promise<AppUser> {
  const db = await getDb()
  const rows = await db.query(
    `INSERT INTO app_user (email, name, roles) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, last_sign_in_at = now()
     RETURNING email, name, roles, created_at, last_sign_in_at`,
    [email, name, [...initialRoles]]
  )
  return toUser(rows[0])
}

export async function listUsers(): Promise<AppUser[]> {
  const db = await getDb()
  const rows = await db.query(
    'SELECT email, name, roles, created_at, last_sign_in_at FROM app_user ORDER BY email'
  )
  return rows.map(toUser)
}

export async function setRoles(email: string, roles: readonly Role[]): Promise<boolean> {
  const known = roles.filter((role) => ROLES.includes(role))
  const db = await getDb()
  const rows = await db.query(
    `UPDATE app_user SET roles = $2
     WHERE email = $1
       AND ($3 OR NOT ('admin' = ANY(app_user.roles)) OR EXISTS (SELECT 1 FROM app_user other WHERE other.email <> $1 AND 'admin' = ANY(other.roles)))
     RETURNING email`,
    [email, known, known.includes('admin')]
  )
  return rows.length > 0
}
