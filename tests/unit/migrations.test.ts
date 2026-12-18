import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { MIGRATIONS } from '@/server/db/schema'

const LOCK_PATH = `${import.meta.dirname}/migrations.lock.json`

const ALLOWED_FORMS = [
  /^CREATE TABLE IF NOT EXISTS \w+ \(/,
  /^ALTER TABLE \w+ ADD COLUMN IF NOT EXISTS \w+ /,
  /^DROP TABLE IF EXISTS \w+$/
]

function sha256(text: string): string {
  return createHash('sha256').update(text).digest('hex')
}

function lockedHashes(): string[] {
  return JSON.parse(readFileSync(LOCK_PATH, 'utf8')) as string[]
}

describe('database change statements in src/server/db/schema.ts', () => {
  it('uses only the allowed forms, so a re-run on an existing database changes nothing', () => {
    const rejected = MIGRATIONS.filter((statement) =>
      ALLOWED_FORMS.every((form) => !form.test(statement.trim()))
    )
    expect(rejected).toEqual([])
  })

  it('leaves every statement already locked exactly as it was', () => {
    const hashes = new Set(MIGRATIONS.map(sha256))
    const missing = lockedHashes().filter((hash) => !hashes.has(hash))
    expect(
      missing,
      'A statement that was already shipped was edited or removed. Put the original back and append a new ALTER TABLE statement instead. Before the first deployment you may edit freely, then run pnpm migrations:lock after each deployment.'
    ).toEqual([])
  })

  it.runIf(process.env.LOCK_MIGRATIONS === 'true')(
    'writes every current statement into the lock (pnpm migrations:lock)',
    () => {
      writeFileSync(LOCK_PATH, `${JSON.stringify(MIGRATIONS.map(sha256), null, 2)}\n`)
      expect(lockedHashes()).toHaveLength(MIGRATIONS.length)
    }
  )
})
