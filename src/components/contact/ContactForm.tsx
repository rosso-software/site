import { type FocusEvent, type FormEvent, useCallback, useRef, useState } from 'react'

import { CONTROL_HEIGHT, FormField, TEXTAREA_HEIGHT } from '@/components/contact/FormField'
import { type TurnstileHandle, TurnstileWidget } from '@/components/contact/TurnstileWidget'
import { Button } from '@/components/ui/Button'
import { contact, PROJECT_TYPE_LABELS } from '@/data/contact'
import { site } from '@/data/site'
import {
  type ContactApiResponse,
  type ContactFieldErrors,
  type ContactPayload,
  contactInputSchema,
  fieldErrors,
  PROJECT_TYPES,
} from '@/lib/contact/schema'
import { env } from '@/lib/env'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

const copy = contact.form

type Status = 'idle' | 'submitting' | 'success' | 'error'

/** Visible fields, in DOM order: the first invalid one gets the focus. */
const FIELDS = ['name', 'email', 'whatsapp', 'projectType', 'message'] as const
type FieldName = (typeof FIELDS)[number]

const isFieldName = (name: string): name is FieldName => FIELDS.includes(name as FieldName)

/** The form control behind a bubbled blur/change event, if it is one of the visible fields. */
function fieldOf(target: EventTarget): { name: FieldName; value: string } | undefined {
  const isControl =
    target instanceof HTMLInputElement ||
    target instanceof HTMLSelectElement ||
    target instanceof HTMLTextAreaElement
  if (!isControl || !isFieldName(target.name)) return undefined
  return { name: target.name, value: target.value }
}

/** Message for a failed send, by HTTP status (`undefined` = network error). */
function errorMessage(status?: number): string {
  if (status === 429) return copy.errors.rateLimited
  if (status === 403) return copy.errors.verification
  return copy.errors.generic
}

/** Reads every field as a string; the schema does the rest (trim, digits, enum). */
function readValues(form: HTMLFormElement): Record<FieldName | 'website', string> {
  const data = new FormData(form)
  const read = (name: string) => {
    const value = data.get(name)
    return typeof value === 'string' ? value : ''
  }
  return {
    name: read('name'),
    email: read('email'),
    whatsapp: read('whatsapp'),
    projectType: read('projectType'),
    message: read('message'),
    website: read('website'),
  }
}

function focusFirstInvalid(form: HTMLFormElement, errors: ContactFieldErrors) {
  const first = FIELDS.find((field) => errors[field])
  const element = first && form.elements.namedItem(first)
  if (element instanceof HTMLElement) element.focus()
}

/**
 * Contact form (lazy chunk, loaded near the section): same Zod schema as the
 * Worker, validated on blur and on submit, Turnstile token per send and a
 * polite live region for the status. On any send error, WhatsApp is offered.
 */
export function ContactForm() {
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<ContactFieldErrors>({})
  /** Text of the live region: validation summary, "sending", errors. */
  const [notice, setNotice] = useState('')
  const [verificationFailed, setVerificationFailed] = useState(false)

  const tokenRef = useRef<string | null>(null)
  const turnstileRef = useRef<TurnstileHandle>(null)
  const successRef = useRef<HTMLHeadingElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const siteKey = env.turnstileSiteKey

  const handleToken = useCallback((token: string | null) => {
    tokenRef.current = token
  }, [])
  const handleTurnstileError = useCallback(() => setVerificationFailed(true), [])

  /** Validates one field; `onBlur` only checks fields that were filled or already show an error. */
  function validateField(name: FieldName, value: string) {
    const result = contactInputSchema.shape[name].safeParse(value)
    setErrors((current) => {
      const next = { ...current }
      if (result.success) delete next[name]
      else next[name] = result.error.issues[0]?.message
      return next
    })
  }

  function handleBlur(event: FocusEvent<HTMLFormElement>) {
    const field = fieldOf(event.target)
    if (field && (field.value.trim() !== '' || errors[field.name])) {
      validateField(field.name, field.value)
    }
  }

  function handleChange(event: FormEvent<HTMLFormElement>) {
    const field = fieldOf(event.target)
    // Clears the message as soon as the field becomes valid.
    if (field && errors[field.name]) validateField(field.name, field.value)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'submitting') return
    const form = event.currentTarget
    const values = readValues(form)

    const parsed = contactInputSchema.safeParse(values)
    if (!parsed.success) {
      const nextErrors = fieldErrors(parsed.error)
      setErrors(nextErrors)
      setStatus('idle')
      setNotice(copy.invalid)
      focusFirstInvalid(form, nextErrors)
      return
    }

    const token = tokenRef.current
    if (!token) {
      setNotice(copy.verificationPending)
      return
    }

    setErrors({})
    setStatus('submitting')
    setNotice(copy.submitting)

    try {
      // The Worker parses the payload again with the same schema.
      const payload: ContactPayload = { ...parsed.data, turnstileToken: token }
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const body = (await response.json().catch(() => undefined)) as ContactApiResponse | undefined

      if (response.ok && body?.ok) {
        setStatus('success')
        setNotice('')
        // The form unmounts: keep the keyboard focus on the confirmation.
        requestAnimationFrame(() => successRef.current?.focus())
        return
      }

      if (response.status === 422 && body && !body.ok && body.errors) {
        setErrors(body.errors)
        setStatus('idle')
        setNotice(copy.invalid)
        focusFirstInvalid(form, body.errors)
        return
      }

      setStatus('error')
      setNotice(errorMessage(response.status))
    } catch {
      setStatus('error')
      setNotice(errorMessage())
    } finally {
      // Tokens are single-use: every attempt needs a new one.
      turnstileRef.current?.reset()
    }
  }

  function handleSendAnother() {
    setStatus('idle')
    setErrors({})
    setNotice('')
    requestAnimationFrame(() => {
      const first = formRef.current?.elements.namedItem('name')
      if (first instanceof HTMLElement) first.focus()
    })
  }

  const submitting = status === 'submitting'
  const canSubmit = Boolean(siteKey) && !verificationFailed

  return (
    <div className="@container/form rounded-md border border-border bg-surface p-6 sm:p-8">
      {status === 'success' ? (
        <div className="space-y-4">
          <h3
            ref={successRef}
            tabIndex={-1}
            className="font-display text-2xl font-medium tracking-display outline-none"
          >
            {copy.success.title}
          </h3>
          <p className="text-muted">{copy.success.text}</p>
          <Button variant="outline" onClick={handleSendAnother}>
            {copy.success.again}
          </Button>
        </div>
      ) : (
        <form
          ref={formRef}
          // `required` marks the mandatory fields for assistive tech; the Zod schema
          // validates, so the browser's own bubbles stay off.
          noValidate
          // Defensive: if a native submit ever slipped past `handleSubmit`, the
          // default GET would put the typed values in the URL (history, logs).
          // A POST to the API gets a 415 there and nothing is logged.
          method="post"
          action="/api/contact"
          onSubmit={handleSubmit}
          onBlur={handleBlur}
          onChange={handleChange}
          className="relative"
        >
          <p className="mb-8 text-sm text-muted">{copy.intro}</p>

          <div className="space-y-5">
            <FormField
              name="name"
              copy={copy.fields.name}
              error={errors.name}
              className={CONTROL_HEIGHT}
            >
              {(control) => (
                <input
                  {...control}
                  type="text"
                  required
                  autoComplete="name"
                  maxLength={80}
                  placeholder={copy.fields.name.placeholder}
                />
              )}
            </FormField>

            <FormField
              name="email"
              copy={copy.fields.email}
              error={errors.email}
              className={CONTROL_HEIGHT}
            >
              {(control) => (
                <input
                  {...control}
                  type="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  maxLength={254}
                  placeholder={copy.fields.email.placeholder}
                />
              )}
            </FormField>

            <FormField
              name="whatsapp"
              copy={copy.fields.whatsapp}
              error={errors.whatsapp}
              className={CONTROL_HEIGHT}
            >
              {(control) => (
                <input
                  {...control}
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  maxLength={20}
                  placeholder={copy.fields.whatsapp.placeholder}
                />
              )}
            </FormField>

            {/* `required` + empty value = `:invalid`: muted like a placeholder until a type is chosen. */}
            <FormField
              name="projectType"
              copy={copy.fields.projectType}
              error={errors.projectType}
              className={`${CONTROL_HEIGHT} appearance-none pr-10 invalid:text-muted [&>option]:text-fg`}
            >
              {(control) => (
                <div className="relative">
                  <select {...control} required defaultValue="">
                    <option value="" disabled>
                      {copy.fields.projectType.placeholder}
                    </option>
                    {PROJECT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {PROJECT_TYPE_LABELS[type]}
                      </option>
                    ))}
                  </select>
                  {/* Chevron for the native select (appearance-none drops the browser arrow). */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted"
                  >
                    <path d="m4 6 4 4 4-4" />
                  </svg>
                </div>
              )}
            </FormField>

            <FormField
              name="message"
              copy={copy.fields.message}
              error={errors.message}
              className={`${TEXTAREA_HEIGHT} resize-y py-3`}
            >
              {(control) => (
                <textarea
                  {...control}
                  required
                  maxLength={2000}
                  placeholder={copy.fields.message.placeholder}
                />
              )}
            </FormField>

            {/* Honeypot: off-screen (not display:none, which some bots skip), out of the tab order. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor="contato-website">{copy.honeypotLabel}</label>
              <input
                id="contato-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            {siteKey && !verificationFailed ? (
              <TurnstileWidget
                ref={turnstileRef}
                siteKey={siteKey}
                onToken={handleToken}
                onLoadError={handleTurnstileError}
              />
            ) : (
              <p className="flex h-[65px] items-center text-sm text-brand-light">
                {siteKey ? copy.verificationUnavailable : copy.notConfigured}
              </p>
            )}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Button
                type="submit"
                size="lg"
                disabled={submitting || !canSubmit}
                className="sm:shrink-0"
              >
                {submitting ? copy.submitting : copy.submit}
              </Button>
              <p className="text-sm text-muted">
                {copy.privacyNote}{' '}
                <a
                  href="/privacidade"
                  className="text-fg underline decoration-border underline-offset-4 transition-colors hover:text-brand-light"
                >
                  {copy.privacyLink}
                </a>
              </p>
            </div>
          </div>
        </form>
      )}

      {/* Always mounted, so screen readers pick up every change. */}
      <div
        id="contato-status"
        role="status"
        aria-live="polite"
        className="mt-6 space-y-4 empty:hidden"
      >
        {notice && status !== 'submitting' && (
          <p className={status === 'error' ? 'text-sm text-brand-light' : 'text-sm text-muted'}>
            {notice}
          </p>
        )}
        {status === 'submitting' && <p className="sr-only">{notice}</p>}
        {status === 'error' && (
          <Button
            href={buildWhatsAppUrl(site.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            variant="outline"
          >
            {copy.whatsappCta}
            <span className="sr-only"> (abre o WhatsApp em nova aba)</span>
          </Button>
        )}
      </div>
    </div>
  )
}
