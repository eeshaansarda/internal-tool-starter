import { noStateSetterInHookArgs } from './no-state-setter-in-hook-args.mts'
import { ruleTester } from './rule-tester.mts'

const prelude = `
  import { useState, type Dispatch, type SetStateAction } from 'react'
  declare function useSync(value: unknown): void
`

ruleTester.run('no-state-setter-in-hook-args', noStateSetterInHookArgs, {
  valid: [
    {
      name: 'a value read from state',
      code: `${prelude} function C() { const [count] = useState(0); useSync(count) }`
    },
    {
      name: 'a setter wrapped in a callback',
      code: `${prelude} function C() { const [, setCount] = useState(0); useSync((n: number) => setCount(n)) }`
    },
    {
      name: 'a setter passed to a non-hook function',
      code: `${prelude} declare function subscribe(f: unknown): void
        function C() { const [, setCount] = useState(0); subscribe(setCount) }`
    },
    {
      name: "a package hook's controlled-state API",
      code: `import { useState } from 'react'
        import { useTable } from 'table-library'
        function C() { const [, setSorting] = useState(0); useTable({ onSortingChange: setSorting }) }`
    }
  ],
  invalid: [
    {
      name: 'a setter passed directly',
      code: `${prelude} function C() { const [, setCount] = useState(0); useSync(setCount) }`,
      errors: [{ messageId: 'setterArg', data: { name: 'setCount', hook: 'useSync' } }]
    },
    {
      name: 'a setter inside an options object',
      code: `${prelude} function C() { const [, setCount] = useState(0); useSync({ onChange: setCount }) }`,
      errors: [{ messageId: 'setterArg' }]
    },
    {
      name: 'a setter forwarded through props',
      code: `${prelude} function C(props: { setCount: Dispatch<SetStateAction<number>> }) { useSync(props.setCount) }`,
      errors: [{ messageId: 'setterArg', data: { name: 'props.setCount', hook: 'useSync' } }]
    },
    {
      name: 'a project hook imported through an alias',
      code: `import { useState } from 'react'
        import { useSync } from '@/hooks/use-sync'
        function C() { const [, setCount] = useState(0); useSync(setCount) }`,
      errors: [{ messageId: 'setterArg' }]
    }
  ]
})
