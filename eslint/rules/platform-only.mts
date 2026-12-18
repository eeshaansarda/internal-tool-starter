import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'
import { createRule } from './create-rule.mts'

const EFFECTS = new Set(['useEffect', 'useLayoutEffect', 'useInsertionEffect'])
const TIMERS = new Set([
  'setTimeout',
  'setInterval',
  'requestAnimationFrame',
  'requestIdleCallback',
  'setImmediate'
])
const PLATFORM_FOLDER = /(?:^|\/)src\/platform\//

function calleeName(callee: TSESTree.Expression): string | null {
  if (callee.type === AST_NODE_TYPES.Identifier) return callee.name
  if (
    callee.type === AST_NODE_TYPES.MemberExpression &&
    !callee.computed &&
    callee.property.type === AST_NODE_TYPES.Identifier
  ) {
    return callee.property.name
  }
  return null
}

export const platformOnly = createRule({
  name: 'platform-only',
  meta: {
    type: 'problem',
    docs: { description: 'Allow effects and timers only inside src/platform/' },
    schema: [],
    defaultOptions: [],
    messages: {
      effect:
        '{{name}} is only allowed in src/platform/. Fetch data in a server component or call a server action (see src/features/requests/ui/status-select.tsx), derive values during render, or add a small named hook to src/platform/ and use it here (see src/platform/use-debounced-callback.ts).',
      timer:
        '{{name}} is only allowed in src/platform/. Use useDebouncedCallback for delayed work or useInterval for repeated work from src/platform/, or add a named hook there. To give a network call a time limit, use AbortSignal.timeout(milliseconds) (see the connect-data recipe).'
    }
  },
  create(context) {
    if (PLATFORM_FOLDER.test(context.filename.replaceAll('\\', '/'))) return {}
    return {
      CallExpression(node) {
        const name = calleeName(node.callee)
        if (!name) return
        if (EFFECTS.has(name)) context.report({ node, messageId: 'effect', data: { name } })
        else if (TIMERS.has(name)) context.report({ node, messageId: 'timer', data: { name } })
      }
    }
  }
})
