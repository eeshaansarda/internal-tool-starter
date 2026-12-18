import 'server-only'
import type { Db } from './types'

export const MIGRATIONS = [
  `CREATE TABLE IF NOT EXISTS app_user (
    email text PRIMARY KEY,
    name text NOT NULL,
    roles text[] NOT NULL DEFAULT '{}',
    created_at timestamptz NOT NULL DEFAULT now(),
    last_sign_in_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS request (
    id serial PRIMARY KEY,
    title text NOT NULL,
    description text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'open',
    priority text NOT NULL DEFAULT 'normal',
    requester text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`
]

export async function applySchema(db: Db): Promise<void> {
  for (const statement of MIGRATIONS) await db.query(statement)
}
