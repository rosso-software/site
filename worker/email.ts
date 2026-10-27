import { PROJECT_TYPE_LABELS } from '@/data/contact'
import type { ContactInput } from '@/lib/contact/schema'

export type ContactEmail = {
  subject: string
  html: string
  text: string
}

const HTML_ESCAPES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

/** Escapes text for HTML element content and quoted attributes. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char)
}

/**
 * Makes user text safe for a single-line header such as the subject: control
 * characters (`\r`, `\n`, tab, C1) and line/paragraph separators become a
 * space, so the value can never break the line or add a header.
 */
export function sanitizeHeaderText(value: string): string {
  return value
    .replace(/[\p{Cc}\u2028\u2029]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const DATE_TIME = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  dateStyle: 'short',
  timeStyle: 'short',
})

/** `wa.me` link for a normalized number; 10–11 digits are assumed to be Brazilian (no country code). */
function whatsAppLink(digits: string): string {
  return `https://wa.me/${digits.length <= 11 ? `55${digits}` : digits}`
}

/**
 * Builds the notification e-mail sent to the site owner. Every user field is
 * escaped in the HTML body; name and project type are sanitized for the subject.
 */
export function buildContactEmail(input: ContactInput, now: Date = new Date()): ContactEmail {
  const typeLabel = PROJECT_TYPE_LABELS[input.projectType]
  const subject = `[Site] ${sanitizeHeaderText(typeLabel)} — ${sanitizeHeaderText(input.name)}`
  const sentAt = `${DATE_TIME.format(now)} (horário de Brasília)`
  const whatsapp = input.whatsapp
    ? {
        text: `${input.whatsapp} (${whatsAppLink(input.whatsapp)})`,
        link: whatsAppLink(input.whatsapp),
      }
    : undefined

  const text = [
    'Nova mensagem pelo formulário do site.',
    '',
    `Nome: ${input.name}`,
    `E-mail: ${input.email}`,
    `WhatsApp: ${whatsapp?.text ?? 'não informado'}`,
    `Tipo de projeto: ${typeLabel}`,
    `Enviado em: ${sentAt}`,
    '',
    'Mensagem:',
    input.message,
    '',
    'Responda este e-mail para falar direto com o visitante (Reply-To).',
  ].join('\n')

  const rows: [string, string][] = [
    ['Nome', escapeHtml(input.name)],
    ['E-mail', escapeHtml(input.email)],
    [
      'WhatsApp',
      whatsapp
        ? `<a href="${escapeHtml(whatsapp.link)}">${escapeHtml(input.whatsapp ?? '')}</a>`
        : 'não informado',
    ],
    ['Tipo de projeto', escapeHtml(typeLabel)],
    ['Enviado em', escapeHtml(sentAt)],
  ]

  const html = `<!doctype html>
<html lang="pt-BR">
  <body style="margin:0;padding:24px;font-family:Arial,sans-serif;color:#111;background:#fff">
    <p style="margin:0 0 16px">Nova mensagem pelo formulário do site.</p>
    <table cellpadding="6" cellspacing="0" style="border-collapse:collapse">
      ${rows
        .map(
          ([label, value]) =>
            `<tr><th align="left" style="padding-right:16px">${label}</th><td>${value}</td></tr>`,
        )
        .join('\n      ')}
    </table>
    <h2 style="margin:24px 0 8px;font-size:16px">Mensagem</h2>
    <p style="margin:0">${escapeHtml(input.message).replace(/\r?\n/g, '<br>')}</p>
    <p style="margin:24px 0 0;color:#555;font-size:13px">Responda este e-mail para falar direto com o visitante (Reply-To).</p>
  </body>
</html>`

  return { subject, html, text }
}
