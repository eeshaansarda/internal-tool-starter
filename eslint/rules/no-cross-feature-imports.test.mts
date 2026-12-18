import { noCrossFeatureImports } from './no-cross-feature-imports.mts'
import { plainRuleTester } from './rule-tester.mts'

const FILE = '/repo/src/features/requests/ui/table.tsx'

plainRuleTester.run('no-cross-feature-imports', noCrossFeatureImports, {
  valid: [
    {
      name: 'an import inside the same feature',
      code: "import { a } from '../schema'",
      filename: FILE
    },
    {
      name: 'the same feature through the alias',
      code: "import { a } from '@/features/requests/schema'",
      filename: FILE
    },
    {
      name: 'shared types at the features root',
      code: "import type { FeatureDefinition } from '../../types'",
      filename: '/repo/src/features/requests/ui/table.tsx'
    },
    {
      name: 'the registry importing every feature',
      code: "import { requestsFeature } from './requests/feature'",
      filename: '/repo/src/features/registry.ts'
    },
    {
      name: 'a page importing two features',
      code: "import { a } from '@/features/users/ui/roles-form'",
      filename: '/repo/src/app/page.tsx'
    }
  ],
  invalid: [
    {
      name: 'a relative import of a sibling feature',
      code: "import { a } from '../../users/ui/roles-form'",
      filename: FILE,
      errors: [{ messageId: 'crossFeature', data: { from: 'requests', to: 'users' } }]
    },
    {
      name: 'an alias import of a sibling feature',
      code: "import { a } from '@/features/users/schema'",
      filename: FILE,
      errors: [{ messageId: 'crossFeature', data: { from: 'requests', to: 'users' } }]
    },
    {
      name: 'a re-export from a sibling feature',
      code: "export { a } from '@/features/users/schema'",
      filename: FILE,
      errors: [{ messageId: 'crossFeature', data: { from: 'requests', to: 'users' } }]
    }
  ]
})
