import { createHash } from 'node:crypto'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { exampleRemoved, findLeftovers } from './example-leftovers.mts'

const DELETED_PATHS = [
  'src/features/requests',
  'src/app/(app)/requests',
  'src/app/api/requests',
  'src/server/db/seed.ts',
  'tests/e2e/requests.spec.ts'
]

const EXAMPLE_LINE = /^Example to copy \(until the request tracker is removed;[^\n]*$/m
const EXAMPLE_REPLACEMENT =
  'Example to copy: your first real feature under `src/features`, the same shape as the users feature in `src/features/users`.'

const REQUEST_STATEMENT = / {2}`CREATE TABLE IF NOT EXISTS request \([\s\S]*?\)`,?\n/

interface Edit {
  file: string
  apply: (text: string) => string
}

const EDITS: Edit[] = [
  {
    file: 'src/features/registry.ts',
    apply: (text) =>
      text
        .replace(/import \{ requestsFeature \}[^\n]*\n/, '')
        .replace('[requestsFeature, usersFeature]', '[usersFeature]')
  },
  {
    file: 'src/server/db/client.ts',
    apply: (text) =>
      text
        .replace(/import \{ seedExampleRequests \}[^\n]*\n/, '')
        .replace(
          / {2}if \(env\.NODE_ENV !== 'production' \|\| env\.SEED_EXAMPLE_DATA === 'true'\)\n {4}await seedExampleRequests\(db\)\n/,
          ''
        )
  },
  {
    file: 'src/server/env.ts',
    apply: (text) => text.replace(/ {2}SEED_EXAMPLE_DATA:[^\n]*\n/, '')
  },
  {
    file: '.env.example',
    apply: (text) =>
      text.replace(/# Set to true to load the invented[^\n]*\nSEED_EXAMPLE_DATA=[^\n]*\n\n?/, '')
  },
  {
    file: 'playwright.config.ts',
    apply: (text) => text.replace(/ *SEED_EXAMPLE_DATA:[^\n]*\n/, '')
  },
  {
    file: 'src/server/db/schema.ts',
    apply: (text) => text.replace(REQUEST_STATEMENT, '').replace(/\)`,\n\]/, ')`\n]')
  },
  {
    file: 'src/lib/permissions.ts',
    apply: (text) =>
      text
        .replace("['requests:read', 'requests:write', 'users:manage']", "['users:manage']")
        .replace("viewer: ['requests:read']", 'viewer: []')
        .replace("editor: ['requests:read', 'requests:write']", 'editor: []')
        .replace(
          "admin: ['requests:read', 'requests:write', 'users:manage']",
          "admin: ['users:manage']"
        )
  },
  {
    file: 'tests/e2e/accessibility.spec.ts',
    apply: (text) => text.replaceAll(/ {2}\{ name: '[a-z-]+', path: '\/requests[^\n]*\n/g, '')
  },
  {
    file: '.agents/skills/add-page/SKILL.md',
    apply: (text) =>
      text
        .replace(
          'only if the existing ones (`requests:read`, `requests:write`, `users:manage`) do not fit',
          'only if the existing ones (see `PERMISSIONS` in that file) do not fit'
        )
        .replace(EXAMPLE_LINE, EXAMPLE_REPLACEMENT)
  },
  {
    file: '.agents/skills/add-form/SKILL.md',
    apply: (text) => text.replace(EXAMPLE_LINE, EXAMPLE_REPLACEMENT)
  },
  {
    file: '.agents/skills/add-table/SKILL.md',
    apply: (text) => text.replace(EXAMPLE_LINE, EXAMPLE_REPLACEMENT)
  },
  {
    file: 'README.md',
    apply: (text) => text.replace(/\| `pnpm remove-example`[^\n]*\n/, '')
  },
  {
    file: 'PRODUCT.md',
    apply: (text) => text.replace(' Do not copy the example request tracker as the product.', '')
  },
  {
    file: 'AGENTS.md',
    apply: (text) =>
      text
        .replace(/- `pnpm remove-example`:[^\n]*\n/, '')
        .replace(
          /The request tracker is a worked example\.[\s\S]*?the sign-in tests do not depend on the example\.\n\n/,
          ''
        )
  }
]

const LOCK_FILE = 'tests/unit/migrations.lock.json'

function sha256(text: string): string {
  return createHash('sha256').update(text).digest('hex')
}

function dropRequestFromLock(root: string, statement: string | undefined): void {
  const path = join(root, LOCK_FILE)
  if (!statement || !existsSync(path)) return
  const lock = JSON.parse(readFileSync(path, 'utf8')) as string[]
  const hash = sha256(statement)
  writeFileSync(
    path,
    `${JSON.stringify(
      lock.filter((entry) => entry !== hash),
      null,
      2
    )}\n`
  )
}

export function removeExample(root: string): { skipped: string[]; leftovers: string[] } {
  const skipped: string[] = []
  const schemaPath = join(root, 'src/server/db/schema.ts')
  const requestStatement = existsSync(schemaPath)
    ? /`(CREATE TABLE IF NOT EXISTS request \([\s\S]*?\))`/.exec(
        readFileSync(schemaPath, 'utf8')
      )?.[1]
    : undefined
  for (const path of DELETED_PATHS) {
    const absolute = join(root, path)
    if (existsSync(absolute)) rmSync(absolute, { recursive: true })
    else skipped.push(`${path} (already gone)`)
  }
  for (const edit of EDITS) {
    const absolute = join(root, edit.file)
    if (!existsSync(absolute)) {
      skipped.push(`${edit.file} (missing)`)
      continue
    }
    const before = readFileSync(absolute, 'utf8')
    const after = edit.apply(before)
    if (after === before) skipped.push(`${edit.file} (nothing to change)`)
    else writeFileSync(absolute, after)
  }
  dropRequestFromLock(root, requestStatement)
  return { skipped, leftovers: findLeftovers(root) }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const root = join(import.meta.dirname, '..')
  if (exampleRemoved(root)) {
    console.error('The example request tracker is already removed.')
  } else {
    const { skipped, leftovers } = removeExample(root)
    for (const line of skipped) console.error(`skipped: ${line}`)
    if (leftovers.length > 0) {
      console.error(
        `These places still mention the example; fix them by hand:\n${leftovers.join('\n')}`
      )
      process.exitCode = 1
    } else {
      console.error('Example removed. Run pnpm format, then pnpm check.')
    }
  }
}
