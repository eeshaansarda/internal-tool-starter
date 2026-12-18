import 'server-only'
import { z } from 'zod'

const commaList = z
  .string()
  .default('')
  .transform((value) =>
    value
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter((item) => item.length > 0)
  )

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().default(''),
  SEED_EXAMPLE_DATA: z.enum(['true', 'false']).default('false'),
  BETTER_AUTH_SECRET: z.string().default(''),
  BETTER_AUTH_URL: z.string().default('http://localhost:3000'),
  OIDC_ISSUER: z.string().default(''),
  OIDC_CLIENT_ID: z.string().default(''),
  OIDC_CLIENT_SECRET: z.string().default(''),
  ALLOWED_EMAIL_DOMAINS: commaList,
  INITIAL_ADMIN_EMAILS: commaList,
  DEFAULT_VIEWER_ACCESS: z.enum(['true', 'false']).default('false'),
  DISABLE_AUTH_RATE_LIMIT: z.enum(['true', 'false']).default('false'),
  DEV_USER_EMAIL: z.string().default('dev@example.com'),
  DEV_USER_ROLES: commaList.default(() => ['admin'])
})

export type Env = z.infer<typeof schema>

export function readEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = schema.safeParse(source)
  if (!parsed.success) {
    throw new Error(
      `Invalid settings: ${parsed.error.issues.map((issue) => `${issue.path.join('.')} ${issue.message}`).join('; ')}. Fix them in .env (see .env.example).`
    )
  }
  return parsed.data
}
