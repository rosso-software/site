/**
 * Typed access to the public (build-time) environment variables.
 * PUBLIC_* values are inlined by Vite (ADR-014), so they must exist when the
 * site is built, not only at runtime.
 */

/** Digits only: country code 55 + area code (2) + number (8 or 9). */
const WHATSAPP_NUMBER_PATTERN = /^55\d{10,11}$/

function readWhatsAppNumber(): string | undefined {
  const value = import.meta.env.PUBLIC_WHATSAPP_NUMBER?.trim()
  if (value && WHATSAPP_NUMBER_PATTERN.test(value)) return value

  // Warn in dev and during prerender (build log); links fall back to the
  // WhatsApp contact picker instead of breaking.
  if (import.meta.env.DEV || import.meta.env.SSR) {
    console.warn(
      '[env] PUBLIC_WHATSAPP_NUMBER ausente ou inválido (esperado: 55 + DDD + número, só dígitos).',
    )
  }
  return undefined
}

/**
 * Public Turnstile site key (`0x4…` in production, `1x…` test keys in dev).
 * Without it the contact form cannot be sent; the build also prints a
 * prominent warning (vite.config.ts).
 */
function readTurnstileSiteKey(): string | undefined {
  const value = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY?.trim()
  if (value) return value

  if (import.meta.env.DEV) {
    console.warn(
      '[env] PUBLIC_TURNSTILE_SITE_KEY ausente: o formulário de contato fica desativado.',
    )
  }
  return undefined
}

export const env = {
  whatsappNumber: readWhatsAppNumber(),
  turnstileSiteKey: readTurnstileSiteKey(),
} as const
