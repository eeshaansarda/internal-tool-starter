import { posix } from 'node:path'
import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'
import { createRule } from './create-rule.mts'

const FEATURE_PATH = /(?:^|\/)src\/features\/([^/]+)\//

function featureOf(path: string): string | null {
  return FEATURE_PATH.exec(path)?.[1] ?? null
}

export const noCrossFeatureImports = createRule({
  name: 'no-cross-feature-imports',
  meta: {
    type: 'problem',
    docs: { description: 'Features may not import from each other' },
    schema: [],
    defaultOptions: [],
    messages: {
      crossFeature:
        "Feature '{{from}}' imports from feature '{{to}}'. Features stay independent: move what both need to src/lib/ or src/components/ (see src/lib/permissions.ts), or pass it in from a page in src/app/. Only src/features/registry.ts and src/app/ may import several features."
    }
  },
  create(context) {
    const filename = context.filename.replaceAll('\\', '/')
    const current = featureOf(filename)
    if (!current) return {}

    function check(source: TSESTree.Node | null | undefined): void {
      if (source?.type !== AST_NODE_TYPES.Literal || typeof source.value !== 'string') return
      const specifier = source.value
      let target: string | null = null
      if (specifier.startsWith('.')) target = posix.resolve(posix.dirname(filename), specifier)
      else if (specifier.startsWith('@/features/')) target = `/src/${specifier.slice(2)}`
      if (target === null) return
      const other = featureOf(target)
      if (other && other !== current) {
        context.report({
          node: source,
          messageId: 'crossFeature',
          data: { from: current, to: other }
        })
      }
    }

    return {
      ImportDeclaration: (node) => {
        check(node.source)
      },
      ExportNamedDeclaration: (node) => {
        check(node.source)
      },
      ExportAllDeclaration: (node) => {
        check(node.source)
      },
      ImportExpression: (node) => {
        check(node.source)
      }
    }
  }
})
