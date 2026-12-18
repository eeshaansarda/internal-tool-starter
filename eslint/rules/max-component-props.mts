import { AST_NODE_TYPES, ESLintUtils, type TSESTree } from '@typescript-eslint/utils'
import type { Declaration } from 'typescript'
import { createRule } from './create-rule.mts'

const PASCAL_CASE = /^[A-Z][A-Za-z0-9]*$/
const WRAPPERS = new Set(['memo', 'forwardRef'])

type ComponentFunction =
  TSESTree.FunctionDeclaration | TSESTree.FunctionExpression | TSESTree.ArrowFunctionExpression

function wrapperName(call: TSESTree.CallExpression): string | null {
  const { callee } = call
  if (callee.type === AST_NODE_TYPES.Identifier) return callee.name
  if (callee.type === AST_NODE_TYPES.MemberExpression && !callee.computed) {
    return callee.property.type === AST_NODE_TYPES.Identifier ? callee.property.name : null
  }
  return null
}

function componentName(fn: ComponentFunction): string | null {
  if (fn.type === AST_NODE_TYPES.FunctionDeclaration) return fn.id?.name ?? null
  let node: TSESTree.Node = fn
  while (
    node.parent.type === AST_NODE_TYPES.CallExpression &&
    WRAPPERS.has(wrapperName(node.parent) ?? '')
  ) {
    node = node.parent
  }
  const declarator = node.parent
  return declarator.type === AST_NODE_TYPES.VariableDeclarator &&
    declarator.id.type === AST_NODE_TYPES.Identifier
    ? declarator.id.name
    : null
}

export const maxComponentProps = createRule<[{ max: number }], 'tooMany'>({
  name: 'max-component-props',
  meta: {
    type: 'suggestion',
    docs: { description: 'Limit the number of props a React component accepts' },
    schema: [
      {
        type: 'object',
        properties: { max: { type: 'integer', minimum: 1 } },
        additionalProperties: false
      }
    ],
    messages: {
      tooMany:
        "Component '{{name}}' accepts {{count}} props (max {{max}}). " +
        'Group related props into an options object or split it via composition.'
    },
    defaultOptions: [{ max: 12 }]
  },
  create(context, [{ max }]) {
    const services = ESLintUtils.getParserServices(context)
    const program = services.program
    const checker = program.getTypeChecker()

    function isProjectDeclared(declaration: Declaration): boolean {
      const sourceFile = declaration.getSourceFile()
      return (
        !sourceFile.fileName.includes('/node_modules/') &&
        !program.isSourceFileDefaultLibrary(sourceFile)
      )
    }

    function check(fn: ComponentFunction): void {
      const name = componentName(fn)
      if (!name || !PASCAL_CASE.test(name)) return
      const param = fn.params[0]
      if (!param) return
      const pattern = param.type === AST_NODE_TYPES.AssignmentPattern ? param.left : param

      const destructured =
        pattern.type === AST_NODE_TYPES.ObjectPattern
          ? pattern.properties.filter((property) => property.type === AST_NODE_TYPES.Property)
              .length
          : 0
      const declared = checker
        .getPropertiesOfType(services.getTypeAtLocation(pattern))
        .filter((property) => (property.getDeclarations() ?? []).some(isProjectDeclared)).length
      const count = Math.max(destructured, declared)

      if (count > max) {
        context.report({ node: param, messageId: 'tooMany', data: { name, count, max } })
      }
    }

    return {
      FunctionDeclaration: check,
      FunctionExpression: check,
      ArrowFunctionExpression: check
    }
  }
})
