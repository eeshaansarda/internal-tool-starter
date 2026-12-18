import { spawnSync } from 'node:child_process'

const inRepository = spawnSync('git', ['rev-parse', '--is-inside-work-tree'], {
  stdio: 'ignore'
})

if (process.env.CI || inRepository.status !== 0) {
  console.error(
    'Skipping git hooks: this folder is not a git repository yet (or this is a build server). After you run git init, run pnpm install again to add them.'
  )
} else {
  const result = spawnSync('pnpm', ['exec', 'lefthook', 'install'], {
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
