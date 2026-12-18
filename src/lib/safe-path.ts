const FALLBACK = '/'
const ORIGIN = 'http://internal.invalid'
const UNSAFE = /[\s\\\p{Cc}]/u

function decoded(value: string): string | null {
  try {
    return decodeURIComponent(value)
  } catch {
    return null
  }
}

export function safeReturnPath(candidate: string | null | undefined): string {
  if (!candidate?.startsWith('/') || UNSAFE.test(candidate)) return FALLBACK
  const url = new URL(candidate, ORIGIN)
  const path = decoded(url.pathname)
  if (url.origin !== ORIGIN || path === null || UNSAFE.test(path) || path.startsWith('//')) {
    return FALLBACK
  }
  if (path === '/login' || path.startsWith('/api/')) return FALLBACK
  return `${url.pathname}${url.search}${url.hash}`
}
