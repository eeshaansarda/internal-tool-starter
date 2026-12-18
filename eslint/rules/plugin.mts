import { maxComponentProps } from './max-component-props.mts'
import { noComments } from './no-comments.mts'
import { noCrossFeatureImports } from './no-cross-feature-imports.mts'
import { noStateSetterInHookArgs } from './no-state-setter-in-hook-args.mts'
import { platformOnly } from './platform-only.mts'

const plugin = {
  meta: { name: 'starter' },
  rules: {
    'max-component-props': maxComponentProps,
    'no-comments': noComments,
    'no-cross-feature-imports': noCrossFeatureImports,
    'no-state-setter-in-hook-args': noStateSetterInHookArgs,
    'platform-only': platformOnly
  }
}

export const starterPlugin: { meta: { name: string } } = plugin
