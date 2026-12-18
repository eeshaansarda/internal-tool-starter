import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()

if (process.env.CI || !existsSync(join(root, '.git'))) {
  console.error('Skipping git hooks: this is not a git checkout, or it is a build server.')
} else {
  const result = spawnSync('pnpm', ['exec', 'lefthook', 'install'], {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  })
  if (result.status !== 0) {
    console.error(
      'The git hooks did not install, so commits and pushes will skip the checks. Run "pnpm exec lefthook install" to see why, fix it, then run "pnpm install" again.'
    )
    process.exitCode = 1
  }
}
