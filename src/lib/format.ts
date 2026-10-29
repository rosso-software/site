const BRL = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})

/** Formats whole reais, e.g. `3000` → "R$ 3.000". */
export function formatBRL(amount: number): string {
  // Intl separates the symbol with a no-break space; keep it so "R$" never
  // wraps away from the number.
  return BRL.format(amount)
}

/** Two-digit counter, e.g. `4` → "04" (portfolio progress, "01 / 04"). */
export function formatCounter(value: number): string {
  return String(value).padStart(2, '0')
}

const LONG_DATE = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' })

/**
 * Long pt-BR date, e.g. `2026-10-28` → "28 de outubro de 2026". Read and
 * formatted in UTC, so the prerendered page and the browser always agree.
 */
export function formatLongDate(isoDate: string): string {
  return LONG_DATE.format(new Date(`${isoDate}T00:00:00Z`))
}
