const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

/** Gives up on a slow siteverify instead of holding the request open. */
const TIMEOUT_MS = 5000

export type TurnstileResult = {
  success: boolean
  /** Turnstile `error-codes` (or `network_error`), for the logs only. */
  errorCodes: string[]
}

type SiteverifyResponse = {
  success?: unknown
  'error-codes'?: unknown
}

/**
 * Validates a Turnstile token server-side. Network failures and malformed
 * responses count as invalid: the form never sends without a verified token.
 */
export async function verifyTurnstile(
  token: string,
  secret: string,
  ip?: string,
): Promise<TurnstileResult> {
  const body = new FormData()
  body.append('secret', secret)
  body.append('response', token)
  if (ip) body.append('remoteip', ip)

  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    const data = (await response.json()) as SiteverifyResponse
    const errorCodes = Array.isArray(data['error-codes'])
      ? data['error-codes'].filter((code): code is string => typeof code === 'string')
      : []
    return { success: data.success === true, errorCodes }
  } catch {
    return { success: false, errorCodes: ['network_error'] }
  }
}
