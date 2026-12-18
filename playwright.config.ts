import { defineConfig } from '@playwright/test'

const APP_PORT = 3200
const BASE_URL = `http://localhost:${String(APP_PORT)}`

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  outputDir: './test-results',
  use: { baseURL: BASE_URL, screenshot: 'off', trace: 'retain-on-failure' },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'journeys',
      testMatch: /.*\.spec\.ts/,
      dependencies: ['setup'],
      use: { storageState: '.data/admin-session.json' }
    }
  ],
  webServer: [
    {
      command: 'pnpm exec tsx tests/support/run-provider.ts',
      url: 'http://localhost:4010/.well-known/openid-configuration',
      reuseExistingServer: false
    },
    {
      command: `pnpm exec next start -p ${String(APP_PORT)}`,
      url: `${BASE_URL}/api/health`,
      reuseExistingServer: false,
      env: {
        DATABASE_URL: 'memory://',
        SEED_EXAMPLE_DATA: 'true',
        BETTER_AUTH_SECRET: 'e2e-secret-that-is-long-enough-for-better-auth-32',
        BETTER_AUTH_URL: BASE_URL,
        OIDC_ISSUER: 'http://localhost:4010',
        OIDC_CLIENT_ID: 'starter-e2e',
        OIDC_CLIENT_SECRET: 'starter-e2e-secret',
        ALLOWED_EMAIL_DOMAINS: 'acme.test',
        INITIAL_ADMIN_EMAILS: 'ann@acme.test',
        DISABLE_AUTH_RATE_LIMIT: 'true'
      }
    }
  ]
})
