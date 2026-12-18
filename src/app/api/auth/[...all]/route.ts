import { toNextJsHandler } from 'better-auth/next-js'
import { getAuth } from '@/server/auth/auth'

const REFUSAL_REDIRECT_PATH = '/login?error=email_'

const asBrowserRedirect = (response: Response): Response => {
  const location = response.headers.get('location')
  if (response.status !== 403 || !location?.startsWith(REFUSAL_REDIRECT_PATH)) return response
  const headers = new Headers(response.headers)
  return new Response(null, { status: 302, headers })
}

export const GET = async (request: Request): Promise<Response> =>
  asBrowserRedirect(await toNextJsHandler(getAuth()).GET(request))

export const POST = async (request: Request): Promise<Response> =>
  toNextJsHandler(getAuth()).POST(request)
