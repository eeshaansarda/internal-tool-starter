import { ESLintUtils } from '@typescript-eslint/utils'

export interface StarterRuleDocs {
  description: string
}

export const createRule = ESLintUtils.RuleCreator<StarterRuleDocs>(
  (name) => `eslint/rules/${name}.mts`
)
