import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'

const ROOT = join(import.meta.dirname, '..')
const DESIGN_CLI = join(ROOT, 'node_modules', '@google', 'design.md', 'dist', 'index.js')
const DESIGN_FILE = join(ROOT, 'DESIGN.md')
const THEME_FILE = join(ROOT, 'src/styles/theme.css')
const PRESET_DIR = join(ROOT, 'design/presets')

const REQUIRED_COLORS = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'destructive',
  'destructive-foreground',
  'warning',
  'warning-foreground',
  'success',
  'success-foreground',
  'border',
  'input',
  'ring'
]
const OPTIONAL_COLORS = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5']
const HEADER = 'Generated from DESIGN.md by `pnpm design`. Edit DESIGN.md, never this file.'
const RADII = ['sm', 'md', 'lg']

const lintReport = z.object({
  findings: z.array(
    z.object({
      severity: z.enum(['error', 'warning', 'info']),
      rule: z.string(),
      message: z.string()
    })
  )
})

function designCli(...args: string[]): string {
  return execFileSync(process.execPath, [DESIGN_CLI, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  })
}

class DesignError extends Error {}

function fail(message: string): never {
  throw new DesignError(message)
}

function lint(file: string, label: string): void {
  const report = lintReport.parse(JSON.parse(designCli('lint', file)))
  const problems = report.findings.filter(
    (finding) =>
      finding.severity === 'error' ||
      (finding.severity === 'warning' && finding.rule !== 'orphaned-tokens')
  )
  if (problems.length > 0) {
    fail(
      [
        `${label} has ${String(problems.length)} problem(s). Edit ${label} and run pnpm design again:`,
        ...problems.map((problem) => `  - ${problem.rule}: ${problem.message}`)
      ].join('\n')
    )
  }
}

function variables(css: string): Map<string, string> {
  const found = new Map<string, string>()
  for (const match of css.matchAll(/^ *--([a-z0-9-]+): (.+);$/gm)) {
    const [, name, value] = match
    if (name && value) found.set(name, value)
  }
  return found
}

function themeFrom(tokens: Map<string, string>, label: string): string {
  const color = (name: string): string | undefined => tokens.get(`color-${name}`)
  const missing = REQUIRED_COLORS.filter((name) => !color(name))
  if (missing.length > 0) {
    fail(
      `${label} is missing these colours: ${missing.join(', ')}. Add each under colors: in ${label} (see design/presets/neutral.md for the full list) and run pnpm design again.`
    )
  }
  const names = [...REQUIRED_COLORS, ...OPTIONAL_COLORS.filter((name) => color(name))]
  const light = names.map((name) => `  --${name}: ${color(name) ?? ''};`)
  const dark = names
    .filter((name) => color(`dark-${name}`))
    .map((name) => `    --${name}: ${color(`dark-${name}`) ?? ''};`)
  const radius = RADII.map((name) => tokens.get(`radius-${name}`)).filter(Boolean)
  const body = tokens.get('font-body')
  const heading = tokens.get('font-title') ?? tokens.get('font-heading') ?? body
  const mono = tokens.get('font-mono')
  const inline = [
    ...names.map((name) => `  --color-${name}: var(--${name});`),
    ...(radius.length === RADII.length
      ? RADII.map((name) => `  --radius-${name}: var(--radius-${name}-value);`)
      : []),
    ...(body ? ['  --font-sans: var(--font-body-value);'] : []),
    ...(heading ? ['  --font-heading: var(--font-heading-value);'] : []),
    ...(mono ? ['  --font-mono: var(--font-mono-value);'] : [])
  ]
  const pairs: [string, string | undefined][] = [
    ...RADII.map((name): [string, string | undefined] => [
      `radius-${name}-value`,
      tokens.get(`radius-${name}`)
    ]),
    ['font-body-value', body],
    ['font-heading-value', heading],
    ['font-mono-value', mono],
    ['text-base-value', tokens.get('text-body')],
    ['control-height', tokens.get('spacing-control')],
    ['row-height', tokens.get('spacing-row')],
    ['page-gutter', tokens.get('spacing-gutter')],
    ['sidebar-width', tokens.get('spacing-sidebar')]
  ]
  const extras = pairs.flatMap(([name, value]) => (value ? [`  --${name}: ${value};`] : []))
  return [
    ':root {',
    ...light,
    ...extras,
    '}',
    '',
    ...(dark.length > 0
      ? ['@media (prefers-color-scheme: dark) {', '  :root {', ...dark, '  }', '}', '']
      : []),
    '@theme inline {',
    ...inline,
    '}',
    ''
  ].join('\n')
}

function themeFor(file: string, label: string): string {
  lint(file, label)
  return themeFrom(variables(designCli('export', '--format', 'css-tailwind', file)), label)
}

function checkPresets(): void {
  for (const entry of readdirSync(PRESET_DIR).filter((name) => name.endsWith('.md'))) {
    themeFor(join(PRESET_DIR, entry), `design/presets/${entry}`)
  }
}

function main(): void {
  const args = process.argv.slice(2)
  const presetFlag = args.indexOf('--preset')
  if (presetFlag !== -1) {
    const name = args[presetFlag + 1] ?? ''
    const file = join(PRESET_DIR, `${name}.md`)
    if (!existsSync(file)) {
      const known = readdirSync(PRESET_DIR)
        .map((entry) => entry.replace(/\.md$/, ''))
        .join(', ')
      fail(`No design preset called "${name}". Choose one of: ${known}.`)
    }
    copyFileSync(file, DESIGN_FILE)
  }
  const css = themeFor(DESIGN_FILE, 'DESIGN.md')
  const output = `/* ${HEADER} */\n${css}`
  if (args.includes('--check')) {
    checkPresets()
    if (!existsSync(THEME_FILE) || readFileSync(THEME_FILE, 'utf8') !== output) {
      fail(
        'src/styles/theme.css is out of date with DESIGN.md. Run pnpm design and commit the result.'
      )
    }
    return
  }
  writeFileSync(THEME_FILE, output)
}

try {
  main()
} catch (error) {
  if (!(error instanceof DesignError)) throw error
  console.error(error.message)
  process.exitCode = 1
}
