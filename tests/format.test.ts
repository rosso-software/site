import { describe, expect, it } from 'vitest'

import { formatBRL, formatCounter } from '@/lib/format'

describe('formatBRL', () => {
  it.each([
    [600, 'R$\u00a0600'],
    [3000, 'R$\u00a03.000'],
    [12500, 'R$\u00a012.500'],
  ])('formats %d as whole reais', (amount, expected) => {
    expect(formatBRL(amount)).toBe(expected)
  })

  it('keeps a no-break space between the symbol and the number', () => {
    expect(formatBRL(59)).not.toContain(' ')
  })
})

describe('formatCounter', () => {
  it.each([
    [1, '01'],
    [4, '04'],
    [12, '12'],
  ])('pads %d to two digits', (value, expected) => {
    expect(formatCounter(value)).toBe(expected)
  })
})
