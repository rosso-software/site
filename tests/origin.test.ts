import { describe, expect, it } from 'vitest'

import { isAllowedOrigin, parseAllowedOrigins } from '../worker/origin'

const ALLOWED = parseAllowedOrigins(
  ' https://rossosoftware.com, https://www.rossosoftware.com ,https://*.rosso-software.workers.dev,',
)
const PRODUCTION_URL = 'https://rossosoftware.com/api/contact'
const LOCAL_URL = 'http://localhost:5173/api/contact'

describe('parseAllowedOrigins', () => {
  it('trims entries and drops empty ones', () => {
    expect(ALLOWED).toEqual([
      'https://rossosoftware.com',
      'https://www.rossosoftware.com',
      'https://*.rosso-software.workers.dev',
    ])
  })
})

describe('isAllowedOrigin', () => {
  it.each([
    'https://rossosoftware.com',
    'https://www.rossosoftware.com',
    'https://rosso-site.rosso-software.workers.dev',
    'https://sprint-4-contato-rosso-site.rosso-software.workers.dev',
  ])('allows %s', (origin) => {
    expect(isAllowedOrigin(origin, ALLOWED, PRODUCTION_URL)).toBe(true)
  })

  it.each([
    ['missing', null],
    ['empty', ''],
    ['opaque', 'null'],
    ['another site', 'https://evil.example'],
    ['lookalike suffix', 'https://rossosoftware.com.evil.example'],
    ['lookalike prefix', 'https://evilrossosoftware.com'],
    ['plain http', 'http://rossosoftware.com'],
    ['wildcard apex', 'https://rosso-software.workers.dev'],
    ['another workers.dev account', 'https://rosso-site.other-account.workers.dev'],
    ['wildcard with a port', 'https://x.rosso-software.workers.dev:8443'],
  ])('denies %s', (_label, origin) => {
    expect(isAllowedOrigin(origin, ALLOWED, PRODUCTION_URL)).toBe(false)
  })

  it('allows local origins only when the Worker itself runs on localhost', () => {
    expect(isAllowedOrigin('http://localhost:5173', ALLOWED, LOCAL_URL)).toBe(true)
    expect(
      isAllowedOrigin('http://127.0.0.1:4173', ALLOWED, 'http://127.0.0.1:4173/api/contact'),
    ).toBe(true)
    expect(isAllowedOrigin('http://localhost:5173', ALLOWED, PRODUCTION_URL)).toBe(false)
  })

  it('still denies foreign origins on localhost', () => {
    expect(isAllowedOrigin('https://evil.example', ALLOWED, LOCAL_URL)).toBe(false)
  })
})
