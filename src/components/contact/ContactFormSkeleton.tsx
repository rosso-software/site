import { cn } from '@/lib/cn'

type Props = {
  /** Visible message while the real form is not available. */
  message: string
  className?: string
}

/** Field heights of the future form (Sprint 4): name, e-mail, WhatsApp, project type, message. */
const FIELDS = ['h-12', 'h-12', 'h-12', 'h-12', 'h-36'] as const

/**
 * Placeholder with the same footprint as the contact form, so swapping in the
 * lazily loaded form later causes no layout shift. The blocks are decorative.
 */
export function ContactFormSkeleton({ message, className }: Props) {
  return (
    <div className={cn('rounded-2xl border border-border bg-surface p-6 sm:p-8', className)}>
      <p className="mb-8 text-sm text-muted">{message}</p>
      <div aria-hidden="true" className="space-y-5">
        {FIELDS.map((height, index) => (
          <div key={index} className="space-y-2">
            <div className="h-3 w-24 rounded bg-surface-2" />
            <div className={cn('rounded-lg border border-border bg-surface-2', height)} />
          </div>
        ))}
        <div className="h-12 rounded-full bg-surface-2" />
      </div>
    </div>
  )
}
