import { getDb } from '@/server/db/client'

export async function GET(): Promise<Response> {
  try {
    await (await getDb()).query('SELECT 1')
    return Response.json({ ok: true })
  } catch {
    return Response.json({ ok: false }, { status: 503 })
  }
}
