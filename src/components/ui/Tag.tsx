import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

type Props = {
  className?: string
  children: ReactNode
}

/** Technology chip in project cards. Render inside a list (`<li>`). */
export function Tag({ className, children }: Props) {
  return (
    <span
      className={cn(
        'inline-flex rounded-md bg-surface-2 px-2.5 py-1 text-xs text-muted',
        className,
      )}
    >
      {children}
    </span>
  )
}
