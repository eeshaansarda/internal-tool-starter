import { noComments } from './no-comments.mts'
import { plainRuleTester } from './rule-tester.mts'

plainRuleTester.run('no-comments', noComments, {
  valid: [
    { name: 'code without comments', code: 'const total = 1 + 2\nexport { total }' },
    {
      name: 'a switch-off with a reason',
      code: 'const a = 1\n// eslint-disable-next-line no-console -- the CLI prints its progress here\nconsole.log(a)'
    },
    {
      name: '@ts-expect-error with a reason',
      code: '// @ts-expect-error -- the library types omit this field\nconst a: number = ""\nexport { a }'
    },
    { name: 'eslint-enable needs no reason', code: '/* eslint-enable no-console */\nconst a = 1' }
  ],
  invalid: [
    {
      name: 'a line comment',
      code: '// add the totals\nconst a = 1',
      errors: [{ messageId: 'comment' }]
    },
    {
      name: 'a block comment',
      code: '/* helper */\nconst a = 1',
      errors: [{ messageId: 'comment' }]
    },
    {
      name: 'a JSX comment',
      code: 'const a = <div>{/* note */}</div>',
      errors: [{ messageId: 'comment' }]
    },
    {
      name: 'a switch-off without a reason',
      code: '// eslint-disable-next-line no-console\nconsole.log(1)',
      errors: [{ messageId: 'missingReason' }]
    },
    {
      name: 'a switch-off with a one-word reason',
      code: '// eslint-disable-next-line no-console -- needed\nconsole.log(1)',
      errors: [{ messageId: 'missingReason' }]
    },
    {
      name: 'switching off a starter rule',
      code: '// eslint-disable-next-line starter/no-comments -- I really want this comment\nconst a = 1',
      errors: [{ messageId: 'protectedRule', data: { rule: 'starter/no-comments' } }]
    },
    {
      name: '@ts-expect-error without a reason',
      code: '// @ts-expect-error\nconst a: number = ""',
      errors: [{ messageId: 'tsReason' }]
    }
  ]
})
