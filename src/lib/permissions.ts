export const ROLES = ['viewer', 'editor', 'admin'] as const
export type Role = (typeof ROLES)[number]

const PERMISSIONS = ['requests:read', 'requests:write', 'users:manage'] as const
export type Permission = (typeof PERMISSIONS)[number]

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  viewer: ['requests:read'],
  editor: ['requests:read', 'requests:write'],
  admin: ['requests:read', 'requests:write', 'users:manage']
}

export function isRole(value: string): value is Role {
  return ROLES.some((role) => role === value)
}

export function permissionsFor(roles: readonly Role[]): Permission[] {
  return PERMISSIONS.filter((permission) =>
    roles.some((role) => ROLE_PERMISSIONS[role].includes(permission))
  )
}
