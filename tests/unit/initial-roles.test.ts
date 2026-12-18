import { describe, expect, it } from 'vitest'
import { initialRolesFor } from '@/server/auth/initial-roles'
import { readEnv } from '@/server/env'

const COMPANY = {
  NODE_ENV: 'test' as const,
  INITIAL_ADMIN_EMAILS: 'ann@acme.test',
  ALLOWED_EMAIL_DOMAINS: 'acme.test'
}

describe('roles given to an account on its first sign-in', () => {
  it('gives no role to a company account by default', () => {
    expect(initialRolesFor('bo@acme.test', readEnv(COMPANY))).toEqual([])
  })

  it('gives the viewer role to every company account when DEFAULT_VIEWER_ACCESS is true', () => {
    const env = readEnv({ ...COMPANY, DEFAULT_VIEWER_ACCESS: 'true' })
    expect(initialRolesFor('bo@acme.test', env)).toEqual(['viewer'])
  })

  it('keeps a listed first admin an admin, not a viewer, when the setting is on', () => {
    const env = readEnv({ ...COMPANY, DEFAULT_VIEWER_ACCESS: 'true' })
    expect(initialRolesFor('Ann@acme.test', env)).toEqual(['admin'])
  })

  it('rejects a DEFAULT_VIEWER_ACCESS value that is not true or false', () => {
    expect(() => readEnv({ ...COMPANY, DEFAULT_VIEWER_ACCESS: 'yes' })).toThrow(
      'DEFAULT_VIEWER_ACCESS'
    )
  })
})
