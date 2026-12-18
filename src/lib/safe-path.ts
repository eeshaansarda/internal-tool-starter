const FALLBACK = '/requests'

export function safeReturnPath(candidate: string | null | undefined): string {
  if (!candidate?.startsWith('/') || candidate.startsWith('//') || candidate.includes('\\')) {
    return FALLBACK
  }
  const path = candidate.split(/[?#]/, 1)[0] ?? ''
  return path === '/login' || path.startsWith('/api/') ? FALLBACK : candidate
}
