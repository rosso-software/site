import { Resend } from 'resend'

import { type ContactApiResponse, contactPayloadSchema, fieldErrors } from '@/lib/contact/schema'

import { buildContactEmail } from './email'
import { json } from './http'
import { type LogEvent, logEvent } from './log'
import { isAllowedOrigin, parseAllowedOrigins } from './origin'
import { verifyTurnstile } from './turnstile'

const ROUTE = '/api/contact'

/** The form sends well under 3 KB; anything above 10 KB is not a real submission. */
export const MAX_BODY_BYTES = 10 * 1024

/** Matches the binding's 60 s window (`wrangler.jsonc`). */
const RETRY_AFTER_SECONDS = '60'

/** Structural subset of the Workers `RateLimit` binding, so tests can fake it. */
export type RateLimiter = {
  limit(options: { key: string }): Promise<{ success: boolean }>
}

/**
 * What `handleContact` reads from the Worker env. The generated `Env` satisfies
 * it; tests pass a minimal object instead of the full runtime types.
 */
export type ContactEnv = {
  CONTACT_TO_EMAIL: string
  CONTACT_FROM_EMAIL: string
  ALLOWED_ORIGINS: string
  RESEND_API_KEY: string
  TURNSTILE_SECRET_KEY: string
  CONTACT_RATE_LIMITER: RateLimiter
}

/** Generic pt-BR messages: the client never sees internal details. */
const MESSAGES = {
  originDenied: 'Origem não permitida.',
  rateLimited: 'Muitas tentativas em pouco tempo. Aguarde um minuto ou chame no WhatsApp.',
  unsupportedMediaType: 'Envie os dados em JSON.',
  payloadTooLarge: 'A mensagem é grande demais.',
  invalidJson: 'Não foi possível ler os dados enviados.',
  validation: 'Revise os campos destacados.',
  turnstile: 'Não foi possível confirmar a verificação anti-spam. Tente de novo.',
  server: 'Não foi possível enviar agora. Tente de novo mais tarde ou chame no WhatsApp.',
} as const

function respond(
  body: ContactApiResponse,
  status: number,
  log: Omit<LogEvent, 'route' | 'status'>,
  headers?: Record<string, string>,
): Response {
  logEvent({ route: ROUTE, status, ...log })
  return json(body, status, headers)
}

function fail(
  error: string,
  status: number,
  log: Omit<LogEvent, 'route' | 'status'>,
  headers?: Record<string, string>,
): Response {
  return respond({ ok: false, error }, status, log, headers)
}

/**
 * Reads the body as text, stopping as soon as it passes `limit` bytes, so an
 * oversized or endless (chunked, no `Content-Length`) body is never buffered.
 * Returns `undefined` when the limit is exceeded.
 */
async function readBody(request: Request, limit: number): Promise<string | undefined> {
  if (!request.body) return ''
  const reader = request.body.getReader()
  const decoder = new TextDecoder()
  let size = 0
  let text = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > limit) {
      await reader.cancel()
      return undefined
    }
    text += decoder.decode(value, { stream: true })
  }
  return text + decoder.decode()
}

function isFilledHoneypot(body: unknown): boolean {
  if (typeof body !== 'object' || body === null || !('website' in body)) return false
  const { website } = body
  return typeof website === 'string' && website.trim() !== ''
}

/**
 * `POST /api/contact`. Order matters: the cheap checks that need no body
 * (origin, rate limit, headers) run before the body is read, and the Turnstile
 * and Resend calls only happen for valid submissions.
 */
export async function handleContact(request: Request, env: ContactEnv): Promise<Response> {
  if (
    !isAllowedOrigin(
      request.headers.get('Origin'),
      parseAllowedOrigins(env.ALLOWED_ORIGINS),
      request.url,
    )
  ) {
    return fail(MESSAGES.originDenied, 403, { reason: 'origin_denied' })
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? undefined
  const { success: withinLimit } = await env.CONTACT_RATE_LIMITER.limit({
    key: `contact:${ip ?? 'unknown'}`,
  })
  if (!withinLimit) {
    return fail(
      MESSAGES.rateLimited,
      429,
      { reason: 'rate_limited' },
      { 'Retry-After': RETRY_AFTER_SECONDS },
    )
  }

  const contentType = request.headers.get('Content-Type') ?? ''
  if (contentType.split(';')[0]?.trim().toLowerCase() !== 'application/json') {
    return fail(MESSAGES.unsupportedMediaType, 415, { reason: 'unsupported_media_type' })
  }

  const declaredLength = Number(request.headers.get('Content-Length') ?? 0)
  if (declaredLength > MAX_BODY_BYTES) {
    return fail(MESSAGES.payloadTooLarge, 413, { reason: 'payload_too_large' })
  }
  const raw = await readBody(request, MAX_BODY_BYTES)
  if (raw === undefined) {
    return fail(MESSAGES.payloadTooLarge, 413, { reason: 'payload_too_large' })
  }

  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return fail(MESSAGES.invalidJson, 400, { reason: 'invalid_json' })
  }

  // Bots get the same answer as people, so they cannot tell they were caught.
  if (isFilledHoneypot(body)) {
    return respond({ ok: true }, 200, { reason: 'honeypot' })
  }

  const parsed = contactPayloadSchema.safeParse(body)
  if (!parsed.success) {
    const errors = fieldErrors(parsed.error)
    return respond({ ok: false, error: MESSAGES.validation, errors }, 422, {
      reason: 'validation_failed',
      // Field names only, never the values.
      code: Object.keys(errors).join(','),
    })
  }

  const { turnstileToken, ...input } = parsed.data
  const turnstile = await verifyTurnstile(turnstileToken, env.TURNSTILE_SECRET_KEY, ip)
  if (!turnstile.success) {
    return fail(MESSAGES.turnstile, 403, {
      reason: 'turnstile_failed',
      code: turnstile.errorCodes.join(',') || undefined,
    })
  }

  const email = buildContactEmail(input)
  try {
    const { error } = await new Resend(env.RESEND_API_KEY).emails.send({
      from: `Site Rosso <${env.CONTACT_FROM_EMAIL}>`,
      to: env.CONTACT_TO_EMAIL,
      replyTo: input.email,
      ...email,
    })
    if (error) {
      return fail(MESSAGES.server, 500, {
        reason: 'resend_error',
        code: `${error.name}${error.statusCode ? `:${error.statusCode}` : ''}`,
      })
    }
  } catch (error) {
    return fail(MESSAGES.server, 500, {
      reason: 'resend_error',
      code: error instanceof Error ? error.name : 'unknown',
    })
  }

  return respond({ ok: true }, 200, { reason: 'sent' })
}
