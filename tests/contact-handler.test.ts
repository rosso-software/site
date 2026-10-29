import { afterEach, beforeEach, describe, expect, it, type Mock, vi } from 'vitest'

import { type ContactEnv, handleContact, MAX_BODY_BYTES } from '../worker/contact'

// The Resend SDK is replaced by a stub: no request ever leaves the test.
const { send } = vi.hoisted(() => ({ send: vi.fn() }))
vi.mock('resend', () => ({
  Resend: class {
    emails = { send }
  },
}))

const URL = 'https://rosso-site.rosso-software.workers.dev/api/contact'
const ORIGIN = 'https://rosso-site.rosso-software.workers.dev'
const IP = '203.0.113.7'

const visitor = {
  name: 'Ana Souza',
  email: 'ana@example.com',
  whatsapp: '(11) 98765-4321',
  projectType: 'landing',
  message: 'Quero uma landing page para a minha academia.',
  website: '',
  turnstileToken: 'test-token',
}

/** Personal data that must never reach the logs. */
const PERSONAL_DATA = ['Ana Souza', 'ana@example.com', '98765', 'academia']

/** Minimal test env: only what `handleContact` reads (no Workers runtime types). */
function createEnv(withinLimit = true): ContactEnv & { CONTACT_RATE_LIMITER: { limit: Mock } } {
  return {
    CONTACT_TO_EMAIL: 'contato@rossosoftware.com',
    CONTACT_FROM_EMAIL: 'site@rossosoftware.com',
    ALLOWED_ORIGINS: 'https://rossosoftware.com,https://*.rosso-software.workers.dev',
    RESEND_API_KEY: 'test-resend-key',
    TURNSTILE_SECRET_KEY: 'test-turnstile-secret',
    CONTACT_RATE_LIMITER: { limit: vi.fn(async () => ({ success: withinLimit })) },
  }
}

type RequestOptions = {
  body?: string
  origin?: string | null
  contentType?: string
  headers?: Record<string, string>
}

function contactRequest({
  body = JSON.stringify(visitor),
  origin = ORIGIN,
  contentType = 'application/json',
  headers = {},
}: RequestOptions = {}): Request {
  return new Request(URL, {
    method: 'POST',
    headers: {
      'Content-Type': contentType,
      'CF-Connecting-IP': IP,
      ...(origin ? { Origin: origin } : {}),
      ...headers,
    },
    body,
  })
}

/** siteverify answer for the stubbed `fetch`. */
function mockTurnstile(success: boolean, errorCodes: string[] = []) {
  const fetchMock = vi.fn(async () => Response.json({ success, 'error-codes': errorCodes }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

let logs: string[]

beforeEach(() => {
  logs = []
  const capture = (...args: unknown[]) => logs.push(args.map(String).join(' '))
  vi.spyOn(console, 'log').mockImplementation(capture)
  vi.spyOn(console, 'error').mockImplementation(capture)
  send.mockReset()
  send.mockResolvedValue({ data: { id: 'email-id' }, error: null })
  mockTurnstile(true)
})

afterEach(() => {
  // Whatever happened, the logs carry no personal data (LGPD, ADR-019).
  for (const line of logs) {
    for (const value of PERSONAL_DATA) expect(line).not.toContain(value)
  }
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

async function call(request: Request, env = createEnv()) {
  const response = await handleContact(request, env)
  return { response, body: (await response.json()) as Record<string, unknown>, env }
}

describe('handleContact', () => {
  it('sends the e-mail and answers 200 for a valid submission', async () => {
    const fetchMock = mockTurnstile(true)
    const { response, body, env } = await call(contactRequest())

    expect(response.status).toBe(200)
    expect(body).toEqual({ ok: true })
    expect(env.CONTACT_RATE_LIMITER.limit).toHaveBeenCalledWith({ key: `contact:${IP}` })

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    const verification = init.body as FormData
    expect(verification.get('secret')).toBe('test-turnstile-secret')
    expect(verification.get('response')).toBe('test-token')
    expect(verification.get('remoteip')).toBe(IP)

    expect(send).toHaveBeenCalledTimes(1)
    expect(send.mock.calls[0]?.[0]).toMatchObject({
      from: 'Site Rosso <site@rossosoftware.com>',
      to: 'contato@rossosoftware.com',
      replyTo: 'ana@example.com',
      subject: '[Site] Landing page — Ana Souza',
    })
    expect(logs.join('\n')).toContain('"reason":"sent"')
  })

  it('sends the security headers and no CORS header', async () => {
    const { response } = await call(contactRequest())
    expect(response.headers.get('Content-Security-Policy')).toBe(
      "default-src 'none'; frame-ancestors 'none'",
    )
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(response.headers.get('Strict-Transport-Security')).toContain('max-age=31536000')
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    expect(response.headers.has('Access-Control-Allow-Origin')).toBe(false)
  })

  it.each([
    ['missing', null],
    ['from another site', 'https://evil.example'],
  ])('answers 403 when the origin is %s, before anything else', async (_label, origin) => {
    const { response, env } = await call(contactRequest({ origin }))
    expect(response.status).toBe(403)
    expect(env.CONTACT_RATE_LIMITER.limit).not.toHaveBeenCalled()
    expect(send).not.toHaveBeenCalled()
    expect(logs.join('\n')).toContain('"reason":"origin_denied"')
  })

  it('answers 429 with Retry-After when the rate limit is exceeded, without reading the body', async () => {
    const request = contactRequest()
    const { response, body } = await call(request, createEnv(false))
    expect(response.status).toBe(429)
    expect(response.headers.get('Retry-After')).toBe('60')
    expect(body.error).toContain('WhatsApp')
    expect(request.bodyUsed).toBe(false)
    expect(send).not.toHaveBeenCalled()
  })

  it('answers 415 for a body that is not JSON', async () => {
    const { response } = await call(contactRequest({ contentType: 'text/plain' }))
    expect(response.status).toBe(415)
  })

  it('accepts a JSON content type with a charset', async () => {
    const { response } = await call(
      contactRequest({ contentType: 'application/json; charset=utf-8' }),
    )
    expect(response.status).toBe(200)
  })

  it('answers 413 when Content-Length announces more than the limit', async () => {
    const { response } = await call(
      contactRequest({ body: '{}', headers: { 'Content-Length': String(MAX_BODY_BYTES + 1) } }),
    )
    expect(response.status).toBe(413)
  })

  it('answers 413 when the body itself is larger than the limit', async () => {
    const body = JSON.stringify({ ...visitor, message: 'x'.repeat(MAX_BODY_BYTES) })
    const { response } = await call(contactRequest({ body }))
    expect(response.status).toBe(413)
    expect(send).not.toHaveBeenCalled()
  })

  it('answers 400 for malformed JSON', async () => {
    const { response } = await call(contactRequest({ body: '{"name": "Ana Souza", ' }))
    expect(response.status).toBe(400)
  })

  it('answers 200 without sending anything when the honeypot is filled', async () => {
    const fetchMock = mockTurnstile(true)
    const { response, body } = await call(
      contactRequest({ body: JSON.stringify({ ...visitor, website: 'https://spam.example' }) }),
    )
    expect(response.status).toBe(200)
    expect(body).toEqual({ ok: true })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(send).not.toHaveBeenCalled()
    expect(logs.join('\n')).toContain('"reason":"honeypot"')
  })

  it('answers 422 with one pt-BR message per invalid field', async () => {
    const { response, body } = await call(
      contactRequest({ body: JSON.stringify({ ...visitor, email: 'ana@', message: 'curta' }) }),
    )
    expect(response.status).toBe(422)
    expect(body).toMatchObject({
      ok: false,
      errors: {
        email: 'Informe um e-mail válido.',
        message: 'A mensagem precisa ter pelo menos 10 caracteres.',
      },
    })
    expect(send).not.toHaveBeenCalled()
  })

  it('answers 403 when Turnstile rejects the token', async () => {
    mockTurnstile(false, ['invalid-input-response'])
    const { response, body } = await call(contactRequest())
    expect(response.status).toBe(403)
    expect(body.error).toContain('verificação anti-spam')
    expect(send).not.toHaveBeenCalled()
    expect(logs.join('\n')).toContain('"code":"invalid-input-response"')
  })

  it('answers 403 when siteverify cannot be reached', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Promise.reject(new TypeError('network down'))),
    )
    const { response } = await call(contactRequest())
    expect(response.status).toBe(403)
    expect(send).not.toHaveBeenCalled()
  })

  it('answers a generic 500 when Resend returns an error', async () => {
    send.mockResolvedValue({
      data: null,
      error: { name: 'invalid_api_key', statusCode: 401, message: 'API key is invalid' },
    })
    const { response, body } = await call(contactRequest())
    expect(response.status).toBe(500)
    expect(JSON.stringify(body)).not.toContain('API key')
    expect(logs.join('\n')).toContain('"code":"invalid_api_key:401"')
  })

  it('answers a generic 500 when the Resend call throws', async () => {
    send.mockRejectedValue(new Error('connection reset by ana@example.com'))
    const { response, body } = await call(contactRequest())
    expect(response.status).toBe(500)
    expect(JSON.stringify(body)).not.toContain('connection reset')
    // Only the error name is logged, never its message (checked in afterEach).
    expect(logs.join('\n')).toContain('"code":"Error"')
  })
})
