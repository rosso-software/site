import { CONTROL_HEIGHT, TEXTAREA_HEIGHT, TURNSTILE_SLOT } from '@/components/contact/FormField'
import { contact } from '@/data/contact'
import { cn } from '@/lib/cn'

const copy = contact.form

/** Same fields and control heights as `ContactForm`, in the same order. */
const FIELDS = [
  { label: copy.fields.name.label, height: CONTROL_HEIGHT },
  { label: copy.fields.email.label, height: CONTROL_HEIGHT },
  {
    label: `${copy.fields.whatsapp.label} ${copy.fields.whatsapp.optional ?? ''}`,
    height: CONTROL_HEIGHT,
  },
  { label: copy.fields.projectType.label, height: CONTROL_HEIGHT },
  { label: copy.fields.message.label, height: TEXTAREA_HEIGHT },
] as const

type Props = {
  /** Replaces the intro line, e.g. when the form chunk failed to load. */
  message?: string
  className?: string
}

/**
 * Prerendered stand-in for the lazy `ContactForm`, with its exact footprint:
 * the labels, button and privacy note are the real texts in transparent ink,
 * so widths and line breaks match and the swap causes no layout shift.
 * Without JavaScript it explains how to get in touch instead.
 */
export function ContactFormSkeleton({ message, className }: Props) {
  return (
    <div
      className={cn(
        '@container/form rounded-md border border-border bg-surface p-6 sm:p-8',
        className,
      )}
    >
      <p className={cn('mb-8 text-sm', message ? 'text-brand-light' : 'text-muted')}>
        {message ?? copy.intro}
      </p>
      <noscript>
        <p className="-mt-4 mb-8 text-sm text-brand-light">{copy.noScript}</p>
      </noscript>

      <div aria-hidden="true" className="space-y-5 select-none">
        {FIELDS.map(({ label, height }) => (
          <div key={label} className="space-y-2">
            <span className="block text-sm font-medium">
              <span className="rounded bg-surface-2 text-transparent">{label}</span>
            </span>
            <div className={cn('rounded-md border border-border bg-surface-2', height)} />
          </div>
        ))}

        {/* Turnstile slot, same height as the widget. */}
        <div className={cn(TURNSTILE_SLOT, 'rounded-md bg-surface-2')} />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <span className="inline-flex h-12 items-center justify-center rounded-full bg-surface-2 px-7 text-base font-medium whitespace-nowrap text-transparent sm:shrink-0">
            {copy.submit}
          </span>
          <p className="text-sm text-transparent">
            <span className="rounded bg-surface-2">
              {copy.privacyNote} {copy.privacyLink}
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}
