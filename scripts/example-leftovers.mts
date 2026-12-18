import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

export const EXAMPLE_FEATURE_DIR = 'src/features/requests'

const LEFTOVER_PATTERNS: readonly RegExp[] = [
  /features\/requests/,
  /requestsFeature/,
  /\(app\)\/requests/,
  /api\/requests/,
  /requests:(?:read|write|\*)/,
  /SEED_EXAMPLE_DATA/,
  /seedExampleRequests/,
  /CREATE TABLE IF NOT EXISTS request\b/,
  /path: '\/requests/,
  /request tracker/i
]

const SKIPPED_FOLDERS = new Set([
  'node_modules',
  '.git',
  '.next',
  '.data',
  'test-results',
  'screenshots',
  'playwright-report',
  'impeccable'
])
const SKIPPED_FILES = new Set([
  'scripts/example-leftovers.mts',
  'scripts/remove-example.mts',
  'tests/unit/example-removal.test.ts',
  'pnpm-lock.yaml'
])
const SCANNED = /\.(?:ts|tsx|mts|mjs|json|md|yaml|yml|example)$/

function files(root: string, folder = root): string[] {
  const found: string[] = []
  for (const name of readdirSync(folder)) {
    if (SKIPPED_FOLDERS.has(name)) continue
    const path = join(folder, name)
    const kind = lstatSync(path)
    if (kind.isSymbolicLink()) continue
    if (kind.isDirectory()) found.push(...files(root, path))
    else if (SCANNED.test(name) || name === '.env.example') found.push(path)
  }
  return found
}

export function exampleRemoved(root: string): boolean {
  return !existsSync(join(root, EXAMPLE_FEATURE_DIR))
}

export function findLeftovers(root: string): string[] {
  const leftovers: string[] = []
  for (const path of files(root)) {
    const name = relative(root, path).replaceAll('\\', '/')
    if (SKIPPED_FILES.has(name)) continue
    const lines = readFileSync(path, 'utf8').split('\n')
    for (const [index, line] of lines.entries()) {
      if (LEFTOVER_PATTERNS.some((pattern) => pattern.test(line))) {
        leftovers.push(`${name}:${String(index + 1)}: ${line.trim()}`)
      }
    }
  }
  return leftovers
}
