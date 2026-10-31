import type { ReactNode } from 'react'

import type { FormFieldCopy } from '@/data/contact'
import { cn } from '@/lib/cn'

/** Props every control receives from `FormField`: ids and ARIA wired to the label and the error. */
export type ControlProps = {
  id: string
  name: string
  'aria-invalid': boolean
  'aria-describedby': string | undefined
  className: string
}

type Props = {
  name: string
  copy: FormFieldCopy
  /** Error message; when set, the control is marked invalid and points to it. */
  error?: string
  /** `className` adds height/shape for each control type (input, select, textarea). */
  className?: string
  children: (control: ControlProps) => ReactNode
}

/**
 * Shared look of inputs, selects and textareas. 16px text, so iOS does not zoom
 * on focus; `block`, because an inline textarea adds a baseline gap below it.
 * The invalid state also shows a text message (color is never the only cue).
 */
const CONTROL =
  'block w-full rounded-md border border-border bg-surface-2 px-4 text-base text-fg transition-colors placeholder:text-muted hover:border-muted/40 focus-visible:border-brand-light aria-invalid:border-brand-light'

/** Height of single-line controls; the skeleton uses it too, so the swap causes no shift. */
export const CONTROL_HEIGHT = 'h-12'

/**
 * Reserved height of the Turnstile widget (also used by the skeleton): 140px
 * for the compact widget, 65px for the flexible one once the form card (the
 * `form` container) is at least 300px wide. See TurnstileWidget.
 */
export const TURNSTILE_SLOT = 'h-[140px] @min-[300px]/form:h-[65px]'

/** Initial height of the message textarea (also used by the skeleton). */
export const TEXTAREA_HEIGHT = 'h-36'

/**
 * Visible label + control + error message, with `aria-invalid` and
 * `aria-describedby` set up. The control itself comes from `children`, so each
 * field keeps its own element, type and `autoComplete`.
 */
export function FormField({ name, copy, error, className, children }: Props) {
  const id = `contato-${name}`
  const errorId = `${id}-erro`

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-fg">
        {copy.label}
        {copy.optional && <span className="font-normal text-muted"> {copy.optional}</span>}
      </label>
      {children({
        id,
        name,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errorId : undefined,
        className: cn(CONTROL, className),
      })}
      {error && (
        <p id={errorId} className="text-sm text-brand-light">
          {error}
        </p>
      )}
    </div>
  )
}
