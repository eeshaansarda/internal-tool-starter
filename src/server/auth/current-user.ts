import 'server-only'
import { headers } from 'next/headers'
import { forbidden, redirect } from 'next/navigation'
import { readEnv } from '@/server/env'
import { emailDomainAllowed, getAuth, isVerified } from './auth'
import { ForbiddenError, UnauthorizedError } from './errors'
import { isRole, permissionsFor, type Permission, type Role } from '@/lib/permissions'
import { recordSignIn } from './users'

export interface CurrentUser {
  email: string
  name: string
  roles: Role[]
  permissions: Permission[]
}

function devUserAllowed(env: { NODE_ENV: string; OIDC_ISSUER: string }): boolean {
  return env.NODE_ENV !== 'production' && env.OIDC_ISSUER === ''
}

function toCurrentUser(email: string, name: string, roles: readonly Role[]): CurrentUser {
  return { email, name, roles: [...roles], permissions: permissionsFor(roles) }
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const requestHeaders = await headers()
  const env = readEnv()
  if (devUserAllowed(env)) {
    return toCurrentUser(env.DEV_USER_EMAIL, 'Dev user', env.DEV_USER_ROLES.filter(isRole))
  }
  const session = await getAuth().api.getSession({ headers: requestHeaders })
  if (!session) return null
  const { email, name, emailVerified } = session.user
  if (!isVerified(emailVerified) || !emailDomainAllowed(email, env.ALLOWED_EMAIL_DOMAINS)) {
    return null
  }
  const initial: Role[] = env.INITIAL_ADMIN_EMAILS.includes(email.toLowerCase()) ? ['admin'] : []
  const stored = await recordSignIn(email.toLowerCase(), name, initial)
  return toCurrentUser(stored.email, stored.name, stored.roles)
}

async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser()
  if (!user) throw new UnauthorizedError()
  return user
}

export async function requirePermission(permission: Permission): Promise<CurrentUser> {
  const user = await requireUser()
  if (!user.permissions.includes(permission)) throw new ForbiddenError(permission)
  return user
}

export async function pageUser(permission: Permission, returnTo: string): Promise<CurrentUser> {
  const user = await getCurrentUser()
  if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`)
  if (!user.permissions.includes(permission)) forbidden()
  return user
}
