import { maxComponentProps } from './max-component-props.mts'
import { ruleTester } from './rule-tester.mts'

const props = (count: number): string =>
  Array.from({ length: count }, (_, index) => `p${String(index)}: string`).join('; ')

ruleTester.run('max-component-props', maxComponentProps, {
  valid: [
    {
      name: 'at the limit',
      code: `function Card(props: { ${props(3)} }) { return null }`,
      options: [{ max: 3 }]
    },
    {
      name: "a native element's inherited attributes",
      code: `import type { ComponentProps } from 'react'
        function Card(props: ComponentProps<'button'> & { tone: string }) { return null }`,
      options: [{ max: 2 }]
    },
    {
      name: 'a function that is not a component',
      code: `function build(options: { ${props(5)} }) { return options }`,
      options: [{ max: 3 }]
    },
    {
      name: 'a component with no props',
      code: 'const Card = () => null',
      options: [{ max: 1 }]
    }
  ],
  invalid: [
    {
      name: 'an inline props type',
      code: `function Card(props: { ${props(4)} }) { return null }`,
      options: [{ max: 3 }],
      errors: [{ messageId: 'tooMany', data: { name: 'Card', count: 4, max: 3 } }]
    },
    {
      name: 'props spread across extended interfaces and intersections',
      code: `interface Base { a: string; b: string }
        interface Props extends Base { c: string }
        const Card = (props: Props & { d: string }) => null`,
      options: [{ max: 3 }],
      errors: [{ messageId: 'tooMany', data: { name: 'Card', count: 4, max: 3 } }]
    },
    {
      name: 'a memo-wrapped component',
      code: `import { memo } from 'react'
        const Card = memo((props: { ${props(4)} }) => null)`,
      options: [{ max: 3 }],
      errors: [{ messageId: 'tooMany' }]
    },
    {
      name: 'destructured props without a type',
      code: 'const Card = ({ a, b, c, d }) => null',
      options: [{ max: 3 }],
      errors: [{ messageId: 'tooMany' }]
    }
  ]
})
