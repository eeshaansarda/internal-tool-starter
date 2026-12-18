import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { startOidcProvider, type OidcProvider } from '../support/oidc-provider'

const request = vi.hoisted(() => ({ cookie: '' }))

vi.mock('next/headers', () => ({
  headers: () => Promise.resolve(new Headers(request.cookie ? { cookie: request.cookie } : {}))
}))

const BASE = 'http://localhost:3000'

let provider: OidcProvider

function cookiesFrom(response: Response, jar: Map<string, string>): void {
  for (const line of response.headers.getSetCookie()) {
    const [pair = '', ...attributes] = line.split(';')
    const separator = pair.indexOf('=')
    const name = pair.slice(0, separator).trim()
    const value = pair.slice(separator + 1).trim()
    if (value === '' || attributes.some((attribute) => attribute.trim() === 'Max-Age=0')) {
      jar.delete(name)
    } else {
      jar.set(name, value)
    }
  }
}

function header(jar: Map<string, string>): string {
  return [...jar].map(([name, value]) => `${name}=${value}`).join('; ')
}

async function signIn(): Promise<{ cookie: string; landed: string }> {
  const { getAuth } = await import('@/server/auth/auth')
  const auth = getAuth()
  const jar = new Map<string, string>()
  const start = await auth.handler(
    new Request(`${BASE}/api/auth/sign-in/social`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: BASE },
      body: JSON.stringify({
        provider: 'oidc',
        callbackURL: '/requests',
        errorCallbackURL: '/login'
      })
    })
  )
  cookiesFrom(start, jar)
  const { url } = (await start.json()) as { url: string }
  const authorize = await fetch(url, { redirect: 'manual' })
  const callbackUrl = authorize.headers.get('location') ?? ''
  const callback = await auth.handler(
    new Request(callbackUrl, { headers: { cookie: header(jar) } })
  )
  cookiesFrom(callback, jar)
  return { cookie: header(jar), landed: callback.headers.get('location') ?? '' }
}

async function api(method: 'GET' | 'POST', cookie: string, body?: unknown): Promise<Response> {
  request.cookie = cookie
  const route = await import('@/app/api/requests/route')
  const init: RequestInit = { method, headers: { 'content-type': 'application/json' } }
  if (body !== undefined) init.body = JSON.stringify(body)
  const call = new Request(`${BASE}/api/requests`, init)
  return method === 'GET' ? route.GET(call) : route.POST(call)
}

function use(email: string, overrides: Partial<OidcProvider['identity']> = {}): void {
  provider.identity = { email, name: 'Test Person', emailVerified: true, ...overrides }
}

beforeAll(async () => {
  provider = await startOidcProvider()
  Object.assign(process.env, {
    DATABASE_URL: 'memory://',
    BETTER_AUTH_SECRET: 'test-secret-that-is-long-enough-for-better-auth-32',
    BETTER_AUTH_URL: BASE,
    OIDC_ISSUER: provider.issuer,
    OIDC_CLIENT_ID: 'starter-test',
    OIDC_CLIENT_SECRET: 'starter-test-secret',
    ALLOWED_EMAIL_DOMAINS: 'acme.test',
    INITIAL_ADMIN_EMAILS: 'boss@acme.test',
    DISABLE_AUTH_RATE_LIMIT: 'true'
  })
})

afterAll(async () => {
  await provider.stop()
})

describe('sign-in against a local OpenID Connect test provider', () => {
  it('sends PKCE (S256) and a nonce on every sign-in request', async () => {
    use('ann@acme.test')
    await signIn()
    await signIn()
    expect(provider.authorizeRequests).toHaveLength(2)
    for (const params of provider.authorizeRequests) {
      expect(params.get('code_challenge_method')).toBe('S256')
      expect(params.get('code_challenge')).toMatch(/^[\w-]{43}$/)
      expect(params.get('nonce')).toMatch(/^[\w-]{16,}$/)
      expect(params.get('state')).toBeTruthy()
    }
    expect(provider.authorizeRequests[0]?.get('nonce')).not.toBe(
      provider.authorizeRequests[1]?.get('nonce')
    )
  })

  it('lets an allowed account in with no roles, so the server answers 403 and not 401', async () => {
    use('ann@acme.test')
    const { cookie, landed } = await signIn()
    expect(landed).toBe('/requests')
    expect((await api('GET', '')).status).toBe(401)
    const refused = await api('GET', cookie)
    expect(refused.status).toBe(403)
    expect(await refused.json()).toEqual({
      error: 'Your account does not have the requests:read permission. Ask an admin for a role.'
    })
    const { listUsers } = await import('@/server/auth/users')
    expect((await listUsers()).find((person) => person.email === 'ann@acme.test')?.roles).toEqual(
      []
    )
  })

  it('enforces roles on the server once an admin grants them', async () => {
    use('bea@acme.test')
    const { cookie } = await signIn()
    expect((await api('GET', cookie)).status).toBe(403)
    const { setRoles } = await import('@/server/auth/users')
    await setRoles('bea@acme.test', ['viewer'])
    const read = await api('GET', cookie)
    expect(read.status).toBe(200)
    expect(Array.isArray(await read.json())).toBe(true)
    const create = { title: 'Spare keyboard', description: '', priority: 'low' }
    expect((await api('POST', cookie, create)).status).toBe(403)
    await setRoles('bea@acme.test', ['editor'])
    expect((await api('POST', cookie, create)).status).toBe(201)
    expect((await api('POST', cookie, { title: 'x' })).status).toBe(422)
  })

  it('gives the first sign-in of a listed admin email the admin role', async () => {
    use('boss@acme.test')
    const { cookie } = await signIn()
    expect((await api('GET', cookie)).status).toBe(200)
    const { listUsers } = await import('@/server/auth/users')
    expect((await listUsers()).find((person) => person.email === 'boss@acme.test')?.roles).toEqual([
      'admin'
    ])
  })

  it('refuses to remove the last admin but allows it once another admin exists', async () => {
    const { setRoles, listUsers } = await import('@/server/auth/users')
    const admins = async (): Promise<string[]> =>
      (await listUsers()).filter((person) => person.roles.includes('admin')).map((p) => p.email)
    expect(await admins()).toEqual(['boss@acme.test'])
    expect(await setRoles('boss@acme.test', ['viewer'])).toBe(false)
    expect(await admins()).toEqual(['boss@acme.test'])
    expect(await setRoles('bea@acme.test', ['admin'])).toBe(true)
    expect(await setRoles('boss@acme.test', [])).toBe(true)
    expect(await admins()).toEqual(['bea@acme.test'])
  })

  it('refuses an account outside the allowed domains and creates no session', async () => {
    use('mallory@evil.test')
    const { cookie, landed } = await signIn()
    expect(landed).toContain('error=')
    expect(cookie).not.toContain('session_token')
    expect((await api('GET', cookie)).status).toBe(401)
  })

  it('refuses an account whose email the provider has not verified', async () => {
    use('carl@acme.test', { emailVerified: false })
    const { cookie, landed } = await signIn()
    expect(landed).toContain('error=')
    expect((await api('GET', cookie)).status).toBe(401)
  })

  it('accepts a Microsoft-style token that proves the email with verified_primary_email only', async () => {
    use('erin@acme.test', { verifiedEmailClaimOnly: true })
    const { cookie, landed } = await signIn()
    expect(landed).not.toContain('error=')
    expect((await api('GET', cookie)).status).toBe(403)
  })

  it('refuses a Microsoft-style token with no verified email claim at all', async () => {
    use('fay@acme.test', { verifiedEmailClaimOnly: true, emailVerified: false })
    const { cookie, landed } = await signIn()
    expect(landed).toContain('error=')
    expect((await api('GET', cookie)).status).toBe(401)
  })

  it('refuses an ID token whose nonce does not match the request', async () => {
    use('dina@acme.test', { nonceOverride: 'a-nonce-the-app-never-sent' })
    const { cookie, landed } = await signIn()
    expect(landed).toContain('error=')
    expect((await api('GET', cookie)).status).toBe(401)
  })
})
