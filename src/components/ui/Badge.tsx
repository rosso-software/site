import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type Variant = 'brand' | 'neutral'

type Props = {
  variant?: Variant
  className?: string
  children: ReactNode
}

const VARIANTS: Record<Variant, string> = {
  // Small carmine text uses brand-light (ADR-011); the border can be brand.
  brand: 'border-brand text-brand-light',
  neutral: 'border-border text-muted',
}

/** Small uppercase label: "Projeto conceito", "Mais procurado", notices. */
export function Badge({ variant = 'neutral', className, children }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border bg-bg px-3 py-1 text-xs font-medium tracking-wide uppercase',
        VARIANTS[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
