import nextPlugin from '@next/eslint-plugin-next'
import eslintComments from '@eslint-community/eslint-plugin-eslint-comments/configs'
import js from '@eslint/js'
import eslintReact from '@eslint-react/eslint-plugin'
import vitest from '@vitest/eslint-plugin'
import prettier from 'eslint-config-prettier'
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'
import betterTailwind from 'eslint-plugin-better-tailwindcss'
import importX from 'eslint-plugin-import-x'
import jsxA11y from 'eslint-plugin-jsx-a11y-x'
import reactHooks from 'eslint-plugin-react-hooks'
import regexp from 'eslint-plugin-regexp'
import unicorn from 'eslint-plugin-unicorn'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import { starterPlugin } from './eslint/rules/plugin.mts'

const TEST_FILES = ['**/*.test.{ts,tsx,mts}', 'tests/**']

const ICON_AND_UI_LIBRARY_BAN = [
  {
    group: [
      'react-icons',
      'react-icons/*',
      '@fortawesome/*',
      '@heroicons/*',
      '@radix-ui/react-icons',
      '@tabler/icons-react'
    ],
    message:
      'Use lucide-react icons, the only icon library here (see src/features/users/feature.ts).'
  },
  {
    group: ['@mui/*', 'antd', '@chakra-ui/*', 'react-bootstrap', '@mantine/*', '@headlessui/*'],
    message:
      'Build the screen from src/components/ui/ and Tailwind classes; do not add a second UI library (see src/features/users/ui/roles-form.tsx).'
  },
  {
    group: ['formik', 'react-final-form', '@tanstack/react-form'],
    message:
      'Use react-hook-form with a zod schema, the only form approach here (see the add-form recipe in .agents/skills/add-form).'
  },
  {
    group: ['axios', 'swr', 'ky', 'got', 'node-fetch'],
    message:
      'Read data in a server component through src/server/db/ or, for an outside web service, the one fetch helper src/server/http.ts (see the connect-data recipe).'
  }
]

const TABLE_HOOK_BAN = {
  name: '@tanstack/react-table',
  importNames: ['useReactTable'],
  message:
    'Call useSortableTable(rows, columns) from src/platform/use-sortable-table.ts instead of useReactTable directly (see src/features/requests/ui/requests-table.tsx).'
}

const BROWSER_ONLY_BAN = [
  ...ICON_AND_UI_LIBRARY_BAN,
  {
    group: [
      'server-only',
      'pg',
      '@electric-sql/pglite',
      'better-auth/api',
      'better-auth/next-js',
      'better-auth/plugins'
    ],
    message:
      'This package holds keys or reaches the database, so it may only load in src/server/ or src/app/. Call a server action from src/features/<name>/actions.ts instead (see src/features/users/actions.ts).'
  }
]

const SERVER_BROWSER_MESSAGE =
  'Server code and browser code stay apart: browser files (src/components, src/platform, src/features/*/ui) never import src/server, and src/server never imports them. Share pure code through src/lib/ (see src/lib/permissions.ts) or call a server action (see src/features/users/actions.ts).'

const BROWSER_FOLDERS = [
  './src/components/**',
  './src/platform/**',
  './src/features/*/ui/**',
  './src/lib/**'
]

const SERVER_BROWSER_BOUNDARIES = [
  { target: BROWSER_FOLDERS, from: ['./src/server/**', './src/features/*/server/**'] },
  { target: './src/server/**', from: BROWSER_FOLDERS.slice(0, 3) },
  { target: './src/features/*/server/**', from: BROWSER_FOLDERS.slice(0, 3) }
].map((zone) => ({ ...zone, message: SERVER_BROWSER_MESSAGE }))

const COLOUR_MESSAGE =
  'Use a theme colour token (such as bg-background, text-muted-foreground, bg-primary) instead of a hard-coded colour. Tokens come from DESIGN.md through src/styles/theme.css; to change a colour, change DESIGN.md and run pnpm design.'

const STYLE_SYNTAX = [
  {
    selector: String.raw`Literal[value=/^\s*(#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})|(rgb|hsl|hwb|oklch|oklab|lab|lch|color)a?\(.*\))\s*$/]`,
    message: COLOUR_MESSAGE
  }
]

const TAILWIND_PALETTE =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black'
const TAILWIND_COLOR_UTILITIES =
  'bg|text|border(-[trblxyse])?|ring(-offset)?|fill|stroke|divide|outline|placeholder|from|via|to|decoration|accent|caret|shadow|inset-shadow'

export default defineConfig(
  globalIgnores([
    '.next',
    '.agents/skills/impeccable',
    'out',
    'coverage',
    'playwright-report',
    'test-results',
    'next-env.d.ts',
    '.data',
    'eslint/rules/fixtures'
  ]),
  {
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
      reportUnusedInlineConfigs: 'error'
    }
  },

  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname
      }
    }
  },
  {
    files: ['**/*.{js,mjs,cjs}'],
    extends: [tseslint.configs.disableTypeChecked]
  },
  {
    rules: {
      curly: ['error', 'multi-line'],
      'default-case-last': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'logical-assignment-operators': ['error', 'always', { enforceForIfStatements: true }],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-else-return': ['error', { allowElseIf: false }],
      'no-implicit-coercion': 'error',
      'no-lonely-if': 'error',
      'no-nested-ternary': 'error',
      'no-param-reassign': 'error',
      'no-restricted-imports': [
        'error',
        { paths: [TABLE_HOOK_BAN], patterns: ICON_AND_UI_LIBRARY_BAN }
      ],
      'no-unneeded-ternary': 'error',
      'no-useless-concat': 'error',
      'no-useless-rename': 'error',
      'no-useless-return': 'error',
      'object-shorthand': 'error',
      'prefer-template': 'error'
    }
  },
  {
    files: ['**/*.{ts,tsx,mts}'],
    rules: {
      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-expect-error': 'allow-with-description',
          'ts-ignore': true,
          'ts-nocheck': true,
          'ts-check': false,
          minimumDescriptionLength: 10
        }
      ],
      '@typescript-eslint/consistent-type-exports': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'inline-type-imports', disallowTypeAnnotations: true }
      ],
      '@typescript-eslint/explicit-function-return-type': ['error', { allowExpressions: true }],
      '@typescript-eslint/method-signature-style': ['error', 'property'],
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      '@typescript-eslint/no-import-type-side-effects': 'error',
      '@typescript-eslint/no-unnecessary-qualifier': 'error',
      '@typescript-eslint/prefer-readonly': 'error',
      '@typescript-eslint/promise-function-async': 'error',
      '@typescript-eslint/require-array-sort-compare': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/switch-exhaustiveness-check': [
        'error',
        { considerDefaultExhaustiveForUnions: false, requireDefaultForNonUnion: true }
      ]
    }
  },

  importX.flatConfigs.recommended,
  importX.flatConfigs.typescript,
  {
    settings: {
      'import-x/resolver-next': [createTypeScriptImportResolver({ alwaysTryTypes: true })]
    },
    rules: {
      'import-x/default': 'off',
      'import-x/named': 'off',
      'import-x/namespace': 'off',
      'import-x/no-named-as-default': 'off',
      'import-x/no-named-as-default-member': 'off',
      'import-x/no-unresolved': 'off',
      'import-x/first': 'error',
      'import-x/newline-after-import': 'error',
      'import-x/no-cycle': 'error',
      'import-x/no-duplicates': ['error', { 'prefer-inline': true }],
      'import-x/no-extraneous-dependencies': 'error',
      'import-x/no-mutable-exports': 'error',
      'import-x/no-restricted-paths': ['error', { zones: SERVER_BROWSER_BOUNDARIES }],
      'import-x/no-self-import': 'error',
      'import-x/no-useless-path-segments': 'error'
    }
  },
  {
    files: ['src/**'],
    ignores: ['src/app/**'],
    rules: { 'import-x/no-default-export': 'error' }
  },

  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/server/env.ts', ...TEST_FILES],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          object: 'process',
          property: 'env',
          message:
            'Read settings through readEnv() in src/server/env.ts so each one is validated and listed in .env.example. Add the setting there.'
        }
      ]
    }
  },

  unicorn.configs.unopinionated,
  {
    rules: {
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
      'unicorn/import-style': 'off',
      'unicorn/no-useless-undefined': ['error', { checkArrowFunctionBody: false }],
      'unicorn/prefer-await': 'off',
      'unicorn/prefer-global-this': 'off',
      'unicorn/prevent-abbreviations': 'off'
    }
  },

  regexp.configs['flat/recommended'],

  eslintComments.recommended,
  {
    rules: {
      '@eslint-community/eslint-comments/require-description': 'error'
    }
  },

  {
    files: [
      'src/server/**',
      'src/app/api/**',
      'src/features/*/server/**',
      'src/features/*/actions.ts',
      'tests/**',
      'scripts/**',
      'eslint/**',
      '*.{ts,mts,mjs}'
    ],
    languageOptions: { globals: globals.node }
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    settings: {
      'better-tailwindcss': { entryPoint: 'src/styles/globals.css' }
    },
    plugins: { '@next/next': nextPlugin, starter: starterPlugin },
    extends: [
      reactHooks.configs.flat['recommended-latest'],
      eslintReact.configs['strict-type-checked'],
      jsxA11y.configs.strict,
      betterTailwind.configs.recommended
    ],
    rules: {
      ...nextPlugin.configs['core-web-vitals'].rules,
      ...Object.fromEntries(
        Object.keys(
          eslintReact.configs['disable-conflict-eslint-plugin-react-hooks'].rules ?? {}
        ).map((rule) => [rule.replace('react-hooks/', '@eslint-react/'), 'off'])
      ),
      'jsx-a11y-x/label-has-associated-control': [
        'error',
        {
          assert: 'either',
          controlComponents: ['Input', 'Select', 'Textarea'],
          labelComponents: ['Label']
        }
      ],
      'better-tailwindcss/enforce-consistent-line-wrapping': 'off',
      'better-tailwindcss/enforce-consistent-class-order': 'off',
      'better-tailwindcss/no-unknown-classes': 'off',
      'better-tailwindcss/no-restricted-classes': [
        'error',
        {
          restrict: [
            {
              pattern: String.raw`^(.*:)?!?(${TAILWIND_COLOR_UTILITIES})-(${TAILWIND_PALETTE})(-\d+)?(/.*)?!?$`,
              message: COLOUR_MESSAGE
            },
            {
              pattern: String.raw`^(.*:)?!?(${TAILWIND_COLOR_UTILITIES})-\[(#|rgb|hsl|oklch).*\]!?$`,
              message: COLOUR_MESSAGE
            }
          ]
        }
      ],
      'starter/no-state-setter-in-hook-args': 'error',
      'no-restricted-syntax': ['error', ...STYLE_SYNTAX]
    }
  },
  {
    files: ['src/components/**', 'src/platform/**', 'src/features/*/ui/**', 'src/lib/**'],
    ignores: TEST_FILES,
    rules: {
      'import-x/no-nodejs-modules': 'error',
      'no-restricted-imports': ['error', { paths: [TABLE_HOOK_BAN], patterns: BROWSER_ONLY_BAN }]
    }
  },
  {
    files: ['src/platform/**'],
    ignores: TEST_FILES,
    rules: {
      'no-restricted-imports': ['error', { patterns: BROWSER_ONLY_BAN }]
    }
  },
  {
    files: ['src/platform/use-sortable-table.ts'],
    rules: { 'react-hooks/incompatible-library': 'off' }
  },
  {
    files: ['src/**/*.tsx'],
    ignores: TEST_FILES,
    rules: {
      'starter/max-component-props': ['error', { max: 12 }],
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }]
    }
  },
  {
    files: ['src/**'],
    ignores: ['src/platform/**', ...TEST_FILES],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'fetch',
          message:
            'No fetch in components. Read data in a server component through src/features/<name>/server/queries.ts, or call a server action (see src/features/users/actions.ts). Calls to outside web services go through src/server/http.ts (see the connect-data recipe).'
        }
      ]
    }
  },
  {
    files: ['src/server/http.ts'],
    rules: { 'no-restricted-globals': 'off' }
  },

  {
    files: TEST_FILES,
    extends: [vitest.configs.recommended],
    rules: {
      '@typescript-eslint/promise-function-async': 'off',
      'vitest/consistent-test-it': ['error', { fn: 'it' }],
      'vitest/no-conditional-expect': 'error',
      'vitest/no-disabled-tests': 'error',
      'vitest/no-focused-tests': 'error',
      'vitest/prefer-to-be': 'error',
      'vitest/require-to-throw-message': 'error'
    }
  },

  {
    files: ['**/*.{ts,tsx,mts,mjs}'],
    plugins: { starter: starterPlugin },
    rules: { 'starter/no-comments': 'error' }
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: TEST_FILES,
    rules: {
      'starter/platform-only': 'error',
      'starter/no-cross-feature-imports': 'error'
    }
  },
  {
    files: ['src/app/**', '*.config.{ts,mts,mjs}'],
    rules: { 'import-x/no-default-export': 'off' }
  },

  prettier
)
