import { AST_NODE_TYPES, ESLintUtils, TSESLint, type TSESTree } from '@typescript-eslint/utils'
import type { Type } from 'typescript'
import { createRule } from './create-rule.mts'

const HOOK_NAME = /^use[A-Z0-9]/
const PROJECT_IMPORT = /^(?:\.|@\/)/

function calleeName(callee: TSESTree.Expression): string | null {
  if (callee.type === AST_NODE_TYPES.Identifier) return callee.name
  if (callee.type === AST_NODE_TYPES.MemberExpression && !callee.computed) {
    return callee.property.type === AST_NODE_TYPES.Identifier ? callee.property.name : null
  }
  return null
}

function isStateSetterType(type: Type): boolean {
  return (
    type.aliasSymbol?.name === 'Dispatch' &&
    type.aliasTypeArguments?.[0]?.aliasSymbol?.name === 'SetStateAction'
  )
}

export const noStateSetterInHookArgs = createRule({
  name: 'no-state-setter-in-hook-args',
  meta: {
    type: 'suggestion',
    docs: { description: 'Disallow passing useState setters into custom hooks' },
    schema: [],
    messages: {
      setterArg:
        "Don't pass the state setter '{{name}}' into '{{hook}}'. " +
        'Have the hook return the value (or own the state itself) and set state at the call site.'
    }
  },
  create(context) {
    const services = ESLintUtils.getParserServices(context)

    function isPackageHook(callee: TSESTree.Expression): boolean {
      let root = callee
      while (root.type === AST_NODE_TYPES.MemberExpression) root = root.object
      if (root.type !== AST_NODE_TYPES.Identifier) return false
      const variable = context.sourceCode
        .getScope(root)
        .references.find((reference) => reference.identifier === root)?.resolved
      return (variable?.defs ?? []).some(
        (def) =>
          def.type === TSESLint.Scope.DefinitionType.ImportBinding &&
          def.parent.type === AST_NODE_TYPES.ImportDeclaration &&
          !PROJECT_IMPORT.test(def.parent.source.value)
      )
    }

    function collectSetters(node: TSESTree.Node, setters: TSESTree.Node[]): TSESTree.Node[] {
      if (node.type === AST_NODE_TYPES.ObjectExpression) {
        for (const property of node.properties) {
          if (property.type === AST_NODE_TYPES.Property) collectSetters(property.value, setters)
        }
      } else if (
        (node.type === AST_NODE_TYPES.Identifier ||
          node.type === AST_NODE_TYPES.MemberExpression) &&
        isStateSetterType(services.getTypeAtLocation(node))
      ) {
        setters.push(node)
      }
      return setters
    }

    return {
      CallExpression(node) {
        const hook = calleeName(node.callee)
        if (!hook || !HOOK_NAME.test(hook) || isPackageHook(node.callee)) return
        for (const argument of node.arguments) {
          for (const setter of collectSetters(argument, [])) {
            context.report({
              node: setter,
              messageId: 'setterArg',
              data: { name: context.sourceCode.getText(setter), hook }
            })
          }
        }
      }
    }
  }
})
