import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type Props = {
  className?: string
  children: ReactNode
}

/** Centered page column with responsive side padding. */
export function Container({ className, children }: Props) {
  return <div className={cn('mx-auto w-full max-w-6xl px-5 sm:px-8', className)}>{children}</div>
}
