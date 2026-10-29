import { describe, expect, it } from 'vitest'

import { formatBRL, formatCounter, formatLongDate } from '@/lib/format'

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

describe('formatLongDate', () => {
  it('writes the date in full, in pt-BR', () => {
    expect(formatLongDate('2026-10-28')).toBe('28 de outubro de 2026')
  })

  it('does not shift the day with the time zone', () => {
    expect(formatLongDate('2026-01-01')).toBe('1 de janeiro de 2026')
  })
})
