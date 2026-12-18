import { RuleTester } from '@typescript-eslint/rule-tester'
import { afterAll, describe, it } from 'vitest'
import { starterPlugin } from './plugin.mts'

RuleTester.afterAll = afterAll
RuleTester.describe = describe
RuleTester.it = it
RuleTester.itOnly = it.only

export const ruleTester = new RuleTester({
  defaultFilenames: { ts: 'file.tsx', tsx: 'file.tsx' },
  languageOptions: {
    parserOptions: {
      ecmaFeatures: { jsx: true },
      project: './tsconfig.json',
      tsconfigRootDir: `${import.meta.dirname}/fixtures`
    }
  }
})

export const plainRuleTester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  plugins: { starter: starterPlugin },
  linterOptions: { reportUnusedDisableDirectives: 'off' }
})
