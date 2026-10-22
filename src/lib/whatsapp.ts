import { env } from '@/lib/env'

/**
 * Builds a `wa.me` link, optionally with a pre-filled message.
 * Without a configured number, the link opens WhatsApp's contact picker.
 */
export function buildWhatsAppUrl(message?: string, number = env.whatsappNumber): string {
  const base = number ? `https://wa.me/${number}` : 'https://wa.me/'
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}
