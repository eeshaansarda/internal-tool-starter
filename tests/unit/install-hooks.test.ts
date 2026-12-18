import { execFileSync, spawnSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { describe, expect, it } from 'vitest'

const SCRIPT = `${import.meta.dirname}/../../scripts/install-hooks.mjs`

const REPOSITORY_VARIABLES = new Set(
  execFileSync('git', ['rev-parse', '--local-env-vars'], { encoding: 'utf8' }).split('\n')
)

function initRepository(folder: string): void {
  const env: NodeJS.ProcessEnv = {
    ...Object.fromEntries(
      Object.entries(process.env).filter(([name]) => !REPOSITORY_VARIABLES.has(name))
    ),
    NODE_ENV: 'test'
  }
  execFileSync('git', ['init', '--quiet'], { cwd: folder, env })
}

function runInstall(options: { git: boolean; pnpmExit: number; ci?: string }): {
  status: number | null
  stderr: string
} {
  const folder = mkdtempSync(join(tmpdir(), 'hooks-'))
  if (options.git) initRepository(folder)
  const bin = join(folder, 'bin')
  mkdirSync(bin)
  writeFileSync(join(bin, 'pnpm'), `#!/bin/sh\nexit ${String(options.pnpmExit)}\n`)
  chmodSync(join(bin, 'pnpm'), 0o755)
  const env: NodeJS.ProcessEnv = {
    NODE_ENV: 'test',
    PATH: `${bin}${delimiter}${process.env.PATH ?? ''}`
  }
  if (options.ci) env.CI = options.ci
  const result = spawnSync(process.execPath, [SCRIPT], { cwd: folder, env, encoding: 'utf8' })
  return { status: result.status, stderr: result.stderr }
}

describe('installing the git hooks after pnpm install', () => {
  it('fails with a plain explanation when the hook install fails in a git checkout', () => {
    const result = runInstall({ git: true, pnpmExit: 1 })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('did not install')
  })

  it('succeeds when the hook install works', () => {
    expect(runInstall({ git: true, pnpmExit: 0 }).status).toBe(0)
  })

  it('skips quietly outside a git checkout, such as a build server copy', () => {
    expect(runInstall({ git: false, pnpmExit: 1 }).status).toBe(0)
  })

  it('skips on a CI server even in a git checkout', () => {
    expect(runInstall({ git: true, pnpmExit: 1, ci: 'true' }).status).toBe(0)
  })
})
