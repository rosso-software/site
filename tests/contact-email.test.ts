import { describe, expect, it } from 'vitest'

import type { ContactInput } from '@/lib/contact/schema'

import { buildContactEmail, escapeHtml, sanitizeHeaderText } from '../worker/email'

const input: ContactInput = {
  name: 'Ana Souza',
  email: 'ana@example.com',
  whatsapp: '11987654321',
  projectType: 'landing',
  message: 'Primeira linha.\nSegunda linha.',
  website: '',
}

/** 12:00 in São Paulo (UTC-3, no daylight saving time). */
const NOW = new Date('2026-10-27T15:00:00Z')

describe('escapeHtml', () => {
  it('escapes the five HTML-sensitive characters', () => {
    expect(escapeHtml(`<a href="x" title='y'>&</a>`)).toBe(
      '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;',
    )
  })
})

describe('sanitizeHeaderText', () => {
  it.each([
    ['Ana\r\nBcc: alvo@example.com', 'Ana Bcc: alvo@example.com'],
    ['Ana\nSouza', 'Ana Souza'],
    ['Ana\tSouza', 'Ana Souza'],
    ['Ana\u0000\u001b[31mSouza', 'Ana [31mSouza'],
    ['Ana\u0085Souza', 'Ana Souza'],
    ['Ana\u2028Souza\u2029', 'Ana Souza'],
    ['  Ana   Souza  ', 'Ana Souza'],
  ])('cleans %j', (value, expected) => {
    expect(sanitizeHeaderText(value)).toBe(expected)
  })
})

describe('buildContactEmail', () => {
  it('builds the subject from the project type label and the name', () => {
    expect(buildContactEmail(input, NOW).subject).toBe('[Site] Landing page — Ana Souza')
  })

  it('never lets line breaks or control characters into the subject', () => {
    const { subject } = buildContactEmail(
      { ...input, name: 'Ana\r\nBcc: alvo@example.com\u0007' },
      NOW,
    )
    expect(subject).toBe('[Site] Landing page — Ana Bcc: alvo@example.com')
    expect(subject).not.toMatch(/[\p{Cc}\u2028\u2029]/u)
  })

  it('escapes every user field in the HTML body', () => {
    const { html } = buildContactEmail(
      {
        ...input,
        name: '<script>alert(1)</script>',
        email: 'x"onmouseover="alert(1)@example.com',
        message: '<img src=x onerror=alert(1)>',
      },
      NOW,
    )
    expect(html).not.toContain('<script>alert')
    expect(html).not.toContain('<img src=x')
    expect(html).not.toContain('"onmouseover="')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;')
  })

  it('keeps the message line breaks in the HTML body', () => {
    expect(buildContactEmail(input, NOW).html).toContain('Primeira linha.<br>Segunda linha.')
  })

  it('lists every field in the text body, with the São Paulo time', () => {
    const { text } = buildContactEmail(input, NOW)
    expect(text).toContain('Nome: Ana Souza')
    expect(text).toContain('E-mail: ana@example.com')
    expect(text).toContain('WhatsApp: 11987654321 (https://wa.me/5511987654321)')
    expect(text).toContain('Tipo de projeto: Landing page')
    expect(text).toMatch(/Enviado em: 27\/10\/2026,? 12:00 \(horário de Brasília\)/)
    expect(text).toContain('Primeira linha.\nSegunda linha.')
  })

  it('marks the optional WhatsApp as not informed', () => {
    const { text, html } = buildContactEmail({ ...input, whatsapp: undefined }, NOW)
    expect(text).toContain('WhatsApp: não informado')
    expect(html).toContain('não informado')
  })

  it('keeps a number that already has the country code', () => {
    const { text } = buildContactEmail({ ...input, whatsapp: '5511987654321' }, NOW)
    expect(text).toContain('https://wa.me/5511987654321')
  })
})
