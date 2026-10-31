import { describe, expect, it } from 'vitest'

import { contactInputSchema, contactPayloadSchema, fieldErrors } from '@/lib/contact/schema'

const valid = {
  name: 'Ana Souza',
  email: 'ana@example.com',
  whatsapp: '(11) 98765-4321',
  projectType: 'landing',
  message: 'Quero uma landing page para a minha academia.',
  website: '',
}

/** First error message of `field`, or `undefined` when the input is valid for it. */
function errorOf(input: Record<string, unknown>, field: string): string | undefined {
  const result = contactInputSchema.safeParse(input)
  return result.success ? undefined : fieldErrors(result.error)[field as keyof typeof valid]
}

describe('contactInputSchema', () => {
  it('accepts a complete submission and normalizes it', () => {
    const result = contactInputSchema.parse({
      ...valid,
      name: '  Ana Souza  ',
      email: ' ana@example.com ',
    })
    expect(result).toMatchObject({
      name: 'Ana Souza',
      email: 'ana@example.com',
      whatsapp: '11987654321',
      projectType: 'landing',
    })
  })

  describe('name', () => {
    it.each([
      ['', 'pelo menos 2'],
      ['A', 'pelo menos 2'],
      ['  A  ', 'pelo menos 2'],
      ['x'.repeat(81), 'no máximo 80'],
    ])('rejects %j', (name, message) => {
      expect(errorOf({ ...valid, name }, 'name')).toContain(message)
    })

    it('rejects a missing name with a pt-BR message', () => {
      expect(errorOf({ ...valid, name: undefined }, 'name')).toBe('Informe o seu nome.')
    })

    it('accepts 80 characters', () => {
      expect(errorOf({ ...valid, name: 'x'.repeat(80) }, 'name')).toBeUndefined()
    })
  })

  describe('email', () => {
    it.each(['ana', 'ana@', '@example.com', 'ana @example.com'])('rejects %j', (email) => {
      expect(errorOf({ ...valid, email }, 'email')).toBe('Informe um e-mail válido.')
    })

    it('rejects more than 254 characters', () => {
      const email = `${'a'.repeat(250)}@x.co`
      expect(errorOf({ ...valid, email }, 'email')).toContain('254')
    })
  })

  describe('whatsapp', () => {
    it.each([
      ['(11) 98765-4321', '11987654321'],
      ['+55 11 98765-4321', '5511987654321'],
      ['11 3456.7890', '1134567890'],
    ])('normalizes %j to digits', (whatsapp, digits) => {
      expect(contactInputSchema.parse({ ...valid, whatsapp }).whatsapp).toBe(digits)
    })

    it.each(['', '   ', undefined])('is optional (%j)', (whatsapp) => {
      expect(contactInputSchema.parse({ ...valid, whatsapp }).whatsapp).toBeUndefined()
    })

    it.each(['98765-432', '55 11 98765-43210', '11 9876x-4321'])('rejects %j', (whatsapp) => {
      expect(errorOf({ ...valid, whatsapp }, 'whatsapp')).toContain('DDD')
    })
  })

  describe('projectType', () => {
    it.each(['landing', 'sistema', 'outro'])('accepts %j', (projectType) => {
      expect(errorOf({ ...valid, projectType }, 'projectType')).toBeUndefined()
    })

    // `automacao` left with the automation service (ADR-020).
    it.each(['', 'ecommerce', 'automacao', undefined])('rejects %j', (projectType) => {
      expect(errorOf({ ...valid, projectType }, 'projectType')).toBe('Escolha o tipo de projeto.')
    })
  })

  describe('message', () => {
    it('rejects fewer than 10 characters after trimming', () => {
      expect(errorOf({ ...valid, message: '   curta   ' }, 'message')).toContain('pelo menos 10')
    })

    it('rejects more than 2000 characters', () => {
      expect(errorOf({ ...valid, message: 'x'.repeat(2001) }, 'message')).toContain('2000')
    })
  })

  it('reports one message per invalid field', () => {
    const result = contactInputSchema.safeParse({
      name: 'A',
      email: 'x',
      projectType: 'foo',
      message: '',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(Object.keys(fieldErrors(result.error)).sort()).toEqual([
        'email',
        'message',
        'name',
        'projectType',
      ])
    }
  })
})

describe('contactPayloadSchema', () => {
  it('requires the Turnstile token', () => {
    const result = contactPayloadSchema.safeParse(valid)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(fieldErrors(result.error).turnstileToken).toBe('Confirme a verificação anti-spam.')
    }
  })

  it('accepts the form fields plus a token', () => {
    expect(contactPayloadSchema.safeParse({ ...valid, turnstileToken: 'token' }).success).toBe(true)
  })
})
