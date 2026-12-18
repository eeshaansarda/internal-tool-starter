import { describe, expect, it } from 'vitest'
import { safeReturnPath } from './safe-path'

describe('safeReturnPath keeps people on this site after sign-in', () => {
  it.each([
    '/%09/evil.com',
    '/\t/evil.com',
    '//evil.com',
    '/\\evil.com',
    '/%5Cevil.com',
    '/%2F/evil.com',
    'https://evil.com',
    '/%0a/evil.com',
    '//[',
    '/login',
    '/api/requests'
  ])('refuses %s', (candidate) => {
    expect(safeReturnPath(candidate)).toBe('/')
  })

  it.each(['/requests', '/requests?q=a%20b&status=open', '/requests/12#notes'])(
    'keeps %s',
    (candidate) => {
      expect(safeReturnPath(candidate)).toBe(candidate)
    }
  )

  it('falls back for a value that is not a single string', () => {
    expect(safeReturnPath(['/a', '/b'])).toBe('/')
    expect(safeReturnPath(42)).toBe('/')
  })

  it('falls back when nothing was asked for', () => {
    expect(safeReturnPath(undefined)).toBe('/')
    expect(safeReturnPath(null)).toBe('/')
  })
})
