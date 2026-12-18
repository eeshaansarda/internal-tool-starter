import { execFileSync } from 'node:child_process'
import {
  cpSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { exampleRemoved, findLeftovers } from '../../scripts/example-leftovers.mts'
import { removeExample } from '../../scripts/remove-example.mts'

const REPO = join(import.meta.dirname, '..', '..')
const scratch: string[] = []

function copyOfStarter(): string {
  const folder = mkdtempSync(join(tmpdir(), 'starter-'))
  scratch.push(folder)
  const listed = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], {
    cwd: REPO,
    encoding: 'utf8'
  })
  for (const file of listed.split('\0')) {
    if (file === '' || file.startsWith('.agents/skills/impeccable/')) continue
    if (!lstatSync(join(REPO, file), { throwIfNoEntry: false })?.isFile()) continue
    mkdirSync(dirname(join(folder, file)), { recursive: true })
    cpSync(join(REPO, file), join(folder, file))
  }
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

  it('is removed completely, with no leftover mention anywhere, by pnpm remove-example', () => {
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
  })

  it('names a stray mention left behind by hand', () => {
    const folder = copyOfStarter()
    removeExample(folder)
    writeFileSync(join(folder, 'docs/notes.md'), 'See requests:read in the old tracker.\n')
    expect(findLeftovers(folder).join('\n')).toContain('docs/notes.md:1')
  })
})
