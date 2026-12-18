import { platformOnly } from './platform-only.mts'
import { plainRuleTester } from './rule-tester.mts'

plainRuleTester.run('platform-only', platformOnly, {
  valid: [
    {
      name: 'useEffect inside src/platform',
      code: 'useEffect(() => {}, [])',
      filename: '/repo/src/platform/use-thing.ts'
    },
    {
      name: 'a timer inside src/platform',
      code: 'setTimeout(() => {}, 5)',
      filename: '/repo/src/platform/use-thing.ts'
    },
    {
      name: 'a custom hook used in a feature',
      code: 'useDebouncedCallback(() => {}, 5)',
      filename: '/repo/src/features/requests/ui/filters.tsx'
    }
  ],
  invalid: [
    {
      name: 'useEffect in a feature',
      code: 'function A() { useEffect(() => {}, []) }',
      filename: '/repo/src/features/requests/ui/filters.tsx',
      errors: [{ messageId: 'effect', data: { name: 'useEffect' } }]
    },
    {
      name: 'React.useLayoutEffect in a component',
      code: 'function A() { React.useLayoutEffect(() => {}, []) }',
      filename: '/repo/src/components/a.tsx',
      errors: [{ messageId: 'effect', data: { name: 'useLayoutEffect' } }]
    },
    {
      name: 'setTimeout in a page',
      code: 'setTimeout(() => {}, 5)',
      filename: '/repo/src/app/page.tsx',
      errors: [{ messageId: 'timer', data: { name: 'setTimeout' } }]
    },
    {
      name: 'setInterval through window',
      code: 'window.setInterval(() => {}, 5)',
      filename: '/repo/src/components/a.tsx',
      errors: [{ messageId: 'timer', data: { name: 'setInterval' } }]
    }
  ]
})
