import 'server-only'
import type { Db } from './types'

const MIGRATIONS = [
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

const SEED_REQUESTS: readonly (readonly [string, string, string, string, string, string])[] = [
  [
    'Laptop for new designer',
    'Starts Monday; needs a 16 inch screen.',
    'open',
    'high',
    'priya.nair@example.com',
    '2026-12-01'
  ],
  [
    'Replace broken badge reader',
    'Front door reader stopped beeping.',
    'in_progress',
    'high',
    'sam.okafor@example.com',
    '2026-12-02'
  ],
  [
    'Projector for meeting room 2',
    'Needs an HDMI and a USB-C input.',
    'open',
    'normal',
    'lena.fischer@example.com',
    '2026-12-03'
  ],
  [
    'Second monitor for finance desk',
    'Two monitors for month-end close.',
    'done',
    'low',
    'omar.haddad@example.com',
    '2026-12-03'
  ],
  [
    'Standing desk for ergonomics review',
    'Recommended after the January review.',
    'rejected',
    'low',
    'priya.nair@example.com',
    '2026-12-04'
  ],
  [
    'Spare chargers for loan pool',
    'Six USB-C chargers, 65 watt.',
    'done',
    'normal',
    'sam.okafor@example.com',
    '2026-12-05'
  ],
  [
    'Webcam for support lead',
    'Current webcam drops frames on calls.',
    'in_progress',
    'normal',
    'lena.fischer@example.com',
    '2026-12-07'
  ],
  [
    'Label printer for warehouse',
    'Thermal printer, 4 inch labels.',
    'open',
    'high',
    'omar.haddad@example.com',
    '2026-12-08'
  ],
  [
    'Headsets for the night shift',
    'Four wireless headsets with a mute light.',
    'open',
    'normal',
    'priya.nair@example.com',
    '2026-12-09'
  ],
  [
    'Docking station for hot desk',
    'Works with both Mac and Windows laptops.',
    'done',
    'normal',
    'sam.okafor@example.com',
    '2026-12-10'
  ],
  [
    'Whiteboard for planning room',
    'Wall mounted, 180 by 120 centimetres.',
    'in_progress',
    'low',
    'lena.fischer@example.com',
    '2026-12-11'
  ],
  [
    'Tablet for site visits',
    'Rugged case and a SIM slot.',
    'open',
    'high',
    'omar.haddad@example.com',
    '2026-12-14'
  ]
]

export async function applySchema(db: Db, seed: boolean): Promise<void> {
  for (const statement of MIGRATIONS) await db.query(statement)
  if (!seed) return
  const [count] = await db.query<{ total: string }>('SELECT count(*)::text AS total FROM request')
  if (count?.total !== '0') return
  for (const [title, description, status, priority, requester, createdAt] of SEED_REQUESTS) {
    await db.query(
      'INSERT INTO request (title, description, status, priority, requester, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
      [title, description, status, priority, requester, createdAt]
    )
  }
}
