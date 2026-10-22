import { env } from '@/lib/env'

/**
 * Builds a `wa.me` link, optionally with a pre-filled message.
 * Without a configured number, the link opens WhatsApp's contact picker.
 */
export function buildWhatsAppUrl(message?: string, number = env.whatsappNumber): string {
  const base = number ? `https://wa.me/${number}` : 'https://wa.me/'
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

/** Default pre-filled message for a pricing plan's call to action. */
export function buildPlanMessage(planName: string): string {
  return `Olá! Vim pelo site e tenho interesse no plano ${planName}.`
}
