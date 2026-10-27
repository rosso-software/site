/**
 * Structured logs without personal data (LGPD, ADR-019): only the route, the
 * status, a fixed reason and a technical code. Never pass anything the visitor
 * typed (name, e-mail, WhatsApp, message) or raw error messages, which can
 * quote the request body.
 */
export type LogReason =
  | 'sent'
  | 'honeypot'
  | 'origin_denied'
  | 'rate_limited'
  | 'unsupported_media_type'
  | 'payload_too_large'
  | 'invalid_json'
  | 'validation_failed'
  | 'turnstile_failed'
  | 'resend_error'
  | 'unhandled'

export type LogEvent = {
  route: string
  status: number
  reason: LogReason
  /** Technical code only, e.g. a Resend error name or Turnstile error codes. */
  code?: string
}

export function logEvent(event: LogEvent): void {
  const line = JSON.stringify({ ...event, ts: new Date().toISOString() })
  if (event.status >= 500) console.error(line)
  else console.log(line)
}
