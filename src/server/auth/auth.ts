import 'server-only'
import { betterAuth, type BetterAuthOptions } from 'better-auth'
import { APIError, createAuthMiddleware } from 'better-auth/api'
import { nextCookies } from 'better-auth/next-js'
import { genericOAuth } from 'better-auth/plugins'
import { z } from 'zod'
import { readEnv } from '@/server/env'

const PROVIDER_ID = 'oidc'

const profileSchema = z.object({
  email: z.string().optional(),
  email_verified: z.union([z.boolean(), z.literal('true'), z.literal('false')]).optional(),
  verified_primary_email: z.array(z.string()).optional(),
  verified_secondary_email: z.array(z.string()).optional()
})

type Claims = z.infer<typeof profileSchema>

function claimsVerifyEmail(claims: Claims): boolean {
  if (isVerified(claims.email_verified)) return true
  const email = claims.email?.toLowerCase()
  if (!email) return false
  const listed = [
    ...(claims.verified_primary_email ?? []),
    ...(claims.verified_secondary_email ?? [])
  ]
  return listed.some((item) => item.toLowerCase() === email)
}

export function emailDomainAllowed(email: string, allowedDomains: readonly string[]): boolean {
  const domain = email.toLowerCase().split('@').at(-1) ?? ''
  return allowedDomains.includes(domain)
}

export function isVerified(value: boolean | string | undefined): boolean {
  return value === true || value === 'true'
}

function authOptions(): BetterAuthOptions {
  const env = readEnv()
  if (env.BETTER_AUTH_SECRET.length < 32) {
    throw new Error(
      'BETTER_AUTH_SECRET must be a random string of at least 32 characters. Generate one with `openssl rand -base64 32` and put it in your hosting settings.'
    )
  }
  if (env.ALLOWED_EMAIL_DOMAINS.length === 0) {
    throw new Error(
      'ALLOWED_EMAIL_DOMAINS is empty. List your company email domains, comma separated, so only they can sign in.'
    )
  }
  if (env.OIDC_ISSUER === '' || env.OIDC_CLIENT_ID === '' || env.OIDC_CLIENT_SECRET === '') {
    throw new Error(
      'Sign-in is not configured. Set OIDC_ISSUER, OIDC_CLIENT_ID and OIDC_CLIENT_SECRET from your Google, Microsoft or Auth0 sign-in app (see README).'
    )
  }
  const allowedDomains = env.ALLOWED_EMAIL_DOMAINS
  return {
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    session: {
      cookieCache: { enabled: true, maxAge: 60 * 60 * 8, strategy: 'jwe', refreshCache: false }
    },
    account: { storeStateStrategy: 'cookie', storeAccountCookie: true },
    rateLimit: { enabled: env.DISABLE_AUTH_RATE_LIMIT !== 'true' },
    advanced: {
      useSecureCookies: env.NODE_ENV === 'production',
      defaultCookieAttributes: { httpOnly: true, sameSite: 'lax' }
    },
    hooks: {
      after: createAuthMiddleware(async (ctx) => {
        const returned = ctx.context.returned
        const code =
          returned instanceof APIError
            ? (returned.body as { code?: string } | undefined)?.code
            : undefined
        if (ctx.path.startsWith('/callback/') && code?.startsWith('email_')) {
          throw ctx.redirect(`/login?error=${code}`)
        }
        await Promise.resolve()
      })
    },
    plugins: [
      nextCookies(),
      genericOAuth({
        config: [
          {
            providerId: PROVIDER_ID,
            clientId: env.OIDC_CLIENT_ID,
            clientSecret: env.OIDC_CLIENT_SECRET,
            discoveryUrl: `${env.OIDC_ISSUER.replace(/\/$/, '')}/.well-known/openid-configuration`,
            scopes: ['openid', 'email', 'profile'],
            pkce: true,
            overrideUserInfo: true,
            postLogoutRedirectURI: '/login',
            requireIdTokenVerification: true,
            requireEmailVerification: true,
            mapProfileToUser: (profile: unknown) => {
              const claims = profileSchema.parse(profile)
              if (!claimsVerifyEmail(claims)) {
                throw new APIError('FORBIDDEN', {
                  code: 'email_not_verified',
                  message: 'Email not verified'
                })
              }
              if (!emailDomainAllowed(claims.email ?? '', allowedDomains)) {
                throw new APIError('FORBIDDEN', {
                  code: 'email_domain_not_allowed',
                  message: 'Email domain not allowed'
                })
              }
              return { emailVerified: true }
            }
          }
        ]
      })
    ]
  }
}

type Auth = ReturnType<typeof betterAuth<BetterAuthOptions>>

const globalForAuth = globalThis as unknown as { starterAuth?: Auth }

export function getAuth(): Auth {
  globalForAuth.starterAuth ??= betterAuth(authOptions())
  return globalForAuth.starterAuth
}
