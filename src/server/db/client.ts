import 'server-only'
import { mkdirSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { Pool } from 'pg'
import { readEnv } from '@/server/env'
import { applySchema } from './schema'
import { seedExampleRequests } from './seed'
import type { Db } from './types'

const globalForDb = globalThis as unknown as { starterDb?: Promise<Db> | undefined }

async function connect(): Promise<Db> {
  const env = readEnv()
  const url = env.DATABASE_URL
  let db: Db
  if (url === '' || url === 'memory://') {
    if (env.NODE_ENV === 'production' && url === '') {
      throw new Error(
        'DATABASE_URL is not set. Set it to your Postgres connection string in the hosting settings.'
      )
    }
    if (url === '') mkdirSync('./.data', { recursive: true })
    const pglite = new PGlite(url === '' ? './.data/pglite' : undefined)
    await pglite.waitReady
    db = {
      query: async <Row extends object>(sql: string, params: readonly unknown[] = []) =>
        (await pglite.query<Row>(sql, [...params])).rows
    }
  } else {
    const pool = new Pool({ connectionString: url })
    pool.on('error', (error) => {
      console.error('Database connection dropped; the next query will reconnect.', error.message)
    })
    db = {
      query: async <Row extends object>(sql: string, params: readonly unknown[] = []) =>
        (await pool.query<Row>(sql, [...params])).rows
    }
  }
  await applySchema(db)
  if (env.NODE_ENV !== 'production' || env.SEED_EXAMPLE_DATA === 'true')
    await seedExampleRequests(db)
  return db
}

export async function getDb(): Promise<Db> {
  globalForDb.starterDb ??= connect().catch((error: unknown) => {
    globalForDb.starterDb = undefined
    throw error
  })
  return globalForDb.starterDb
}
