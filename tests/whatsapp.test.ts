import { describe, expect, it } from 'vitest'

import { buildPlanMessage, buildWhatsAppUrl } from '@/lib/whatsapp'

const NUMBER = '5511987654321'

describe('buildWhatsAppUrl', () => {
  it('links to the number without a message', () => {
    expect(buildWhatsAppUrl(undefined, NUMBER)).toBe(`https://wa.me/${NUMBER}`)
  })

  it('encodes the pre-filled message', () => {
    expect(buildWhatsAppUrl('Olá! Plano Landing Page & cia?', NUMBER)).toBe(
      `https://wa.me/${NUMBER}?text=Ol%C3%A1!%20Plano%20Landing%20Page%20%26%20cia%3F`,
    )
  })

  it('opens the contact picker when no number is configured', () => {
    expect(buildWhatsAppUrl('Oi', '')).toBe('https://wa.me/?text=Oi')
  })
})

describe('buildPlanMessage', () => {
  it('names the plan', () => {
    expect(buildPlanMessage('Landing Page')).toBe(
      'Olá! Vim pelo site e tenho interesse no plano Landing Page.',
    )
  })
})
