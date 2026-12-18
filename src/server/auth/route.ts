import 'server-only'
import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { ForbiddenError, UnauthorizedError } from './errors'

export async function respond(run: () => Promise<unknown>, successStatus = 200): Promise<Response> {
  try {
    return NextResponse.json(await run(), { status: successStatus })
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: error.message }, { status: 401 })
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    if (error instanceof ZodError) {
      return NextResponse.json({ error: 'Invalid input', issues: error.issues }, { status: 422 })
    }
    throw error
  }
}
