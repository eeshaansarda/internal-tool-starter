import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { exampleRemoved, findLeftovers } from '../../scripts/example-leftovers.mts'
import { removeExample } from '../../scripts/remove-example.mts'

const REPO = join(import.meta.dirname, '..', '..')
const scratch: string[] = []

const NOT_COPIED = new Set(['node_modules', '.git', '.next', '.data', 'test-results', 'impeccable'])

function copyOfStarter(): string {
  const folder = mkdtempSync(join(tmpdir(), 'starter-'))
  scratch.push(folder)
  cpSync(REPO, folder, {
    recursive: true,
    verbatimSymlinks: true,
    filter: (source) => !NOT_COPIED.has(basename(source))
  })
  return folder
}

afterAll(() => {
  for (const folder of scratch) rmSync(folder, { recursive: true, force: true })
})

describe('the example request tracker', () => {
  it('leaves nothing behind in this checkout once the example folder is gone', () => {
    if (!exampleRemoved(REPO)) return
    expect(findLeftovers(REPO)).toEqual([])
  })

  it.runIf(!exampleRemoved(REPO))(
    'is removed completely by pnpm remove-example, with no mention left',
    () => {
      const folder = copyOfStarter()
      expect(exampleRemoved(folder)).toBe(false)
      expect(findLeftovers(folder).length).toBeGreaterThan(0)
      const { leftovers } = removeExample(folder)
      expect(leftovers).toEqual([])
      expect(exampleRemoved(folder)).toBe(true)
      expect(readFileSync(join(folder, 'src/features/registry.ts'), 'utf8')).toBe(
        "import { usersFeature } from './users/feature'\n\nexport const features = [usersFeature]\n"
      )
      const schema = readFileSync(join(folder, 'src/server/db/schema.ts'), 'utf8')
      expect(schema).toContain('app_user')
      expect(schema).not.toContain('request')
    }
  )

  it.runIf(!exampleRemoved(REPO))('names a stray mention left behind by hand', () => {
    const folder = copyOfStarter()
    removeExample(folder)
    writeFileSync(join(folder, 'docs/notes.md'), 'See requests:read in the old tracker.\n')
    expect(findLeftovers(folder).join('\n')).toContain('docs/notes.md:1')
  })
})
