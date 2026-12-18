import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'
import { starterPlugin } from './eslint/rules/plugin.mts'

export default defineConfig(
  globalIgnores([
    '.next',
    '.agents/skills/impeccable',
    'out',
    'coverage',
    'playwright-report',
    'test-results',
    'next-env.d.ts',
    '.data',
    'eslint/rules/fixtures'
  ]),
  {
    files: ['**/*.{ts,tsx,mts,mjs}'],
    languageOptions: { parser: tseslint.parser },
    linterOptions: { noInlineConfig: true },
    plugins: { starter: starterPlugin },
    rules: { 'starter/no-comments': 'error' }
  }
)
