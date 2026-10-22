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
