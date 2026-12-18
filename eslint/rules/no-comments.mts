import { createRule } from './create-rule.mts'

const DIRECTIVE = /^\s*eslint-(disable-next-line|disable-line|disable|enable)(?:\s([\s\S]*))?$/
const REASON_SEPARATOR = /\s-{2,}\s/
const TS_DIRECTIVE = /^\s*@ts-expect-error\b([\s\S]*)$/
const MIN_REASON_LENGTH = 10
const PROTECTED_RULES = /^(?:starter\/|@eslint-community\/eslint-comments\/)/

export const noComments = createRule({
  name: 'no-comments',
  meta: {
    type: 'problem',
    docs: { description: 'Disallow comments, except a reason on a rule switch-off' },
    schema: [],
    defaultOptions: [],
    messages: {
      comment:
        'Remove this comment. Comments go stale and give agents an escape hatch. Say it in the code instead: rename the variable or function, extract a small well-named function, or pin the behaviour in a test. src/lib/safe-path.ts is a file that needs none.',
      missingReason:
        'A rule switch-off needs a written reason. Write `eslint-disable-next-line <rule> -- <why this one line must break the rule>` (at least {{min}} characters). Better still, fix the code so the rule passes.',
      blanketDisable:
        'Name the rule you are switching off: `eslint-disable-next-line <rule> -- <reason>`. Switching off every rule at once is never allowed.',
      protectedRule:
        'The rule {{rule}} guards the starter and cannot be switched off. Fix the code the rule points at instead (see AGENTS.md, Never do).',
      tsReason:
        '@ts-expect-error needs a written reason: `@ts-expect-error -- <why the types are wrong here>` (at least {{min}} characters). Better still, fix the types.'
    }
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if ((comment.type as string) === 'Shebang') continue
          const directive = DIRECTIVE.exec(comment.value)
          if (directive) {
            const [, kind = '', rest = ''] = directive
            if (kind === 'enable') continue
            const [rulePart = '', ...reasonParts] = ` ${rest}`.split(REASON_SEPARATOR)
            const reason = reasonParts.join(' ').trim()
            const rules = rulePart
              .split(',')
              .map((rule) => rule.trim())
              .filter((rule) => rule.length > 0)
            const protectedRule = rules.find((rule) => PROTECTED_RULES.test(rule))
            if (rules.length === 0) {
              context.report({ loc: comment.loc, messageId: 'blanketDisable' })
            } else if (protectedRule) {
              context.report({
                loc: comment.loc,
                messageId: 'protectedRule',
                data: { rule: protectedRule }
              })
            } else if (reason.length < MIN_REASON_LENGTH) {
              context.report({
                loc: comment.loc,
                messageId: 'missingReason',
                data: { min: MIN_REASON_LENGTH }
              })
            }
            continue
          }
          const tsDirective = TS_DIRECTIVE.exec(comment.value)
          if (tsDirective) {
            const reason = (tsDirective[1] ?? '').replace(/^\s*-{2,}\s*/, '').trim()
            if (reason.length < MIN_REASON_LENGTH) {
              context.report({
                loc: comment.loc,
                messageId: 'tsReason',
                data: { min: MIN_REASON_LENGTH }
              })
            }
            continue
          }
          context.report({ loc: comment.loc, messageId: 'comment' })
        }
      }
    }
  }
})
