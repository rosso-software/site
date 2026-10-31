import { z } from 'zod'

/**
 * Contact form schema, shared by the browser (validation on blur/submit) and
 * the Worker (`POST /api/contact`), so both sides enforce the same rules.
 * Keep this module free of DOM and Workers APIs: it runs in both runtimes.
 */

// No `new Function` (JIT parsing): the site CSP has no 'unsafe-eval' and Zod's
// eval probe, although caught, is reported as a CSP violation. The Workers
// runtime blocks eval too. Small schemas, no measurable cost (ADR-019).
z.config({ jitless: true })

/**
 * Project types offered in the form. Labels live in `src/data/contact.ts`.
 * `automacao` was removed with the automation service (ADR-020): the Worker
 * now answers 422 for it, like any other unknown value.
 */
export const PROJECT_TYPES = ['landing', 'sistema', 'outro'] as const

export type ProjectType = (typeof PROJECT_TYPES)[number]

/** Formatting characters people type in phone numbers: `(11) 9 8765-4321`, `+55 …`. */
const PHONE_FORMATTING = /[\s().+-]/g

const name = z
  .string({ error: 'Informe o seu nome.' })
  .trim()
  .min(2, { error: 'O nome precisa ter pelo menos 2 caracteres.' })
  .max(80, { error: 'O nome pode ter no máximo 80 caracteres.' })

// Trim first, then check the format: `z.email()` alone would reject the
// trailing space a mobile keyboard adds after autocomplete.
const email = z
  .string({ error: 'Informe o seu e-mail.' })
  .trim()
  .max(254, { error: 'O e-mail pode ter no máximo 254 caracteres.' })
  .pipe(z.email({ error: 'Informe um e-mail válido.' }))

/** Optional; normalized to digits only. Empty input becomes `undefined`. */
const whatsapp = z
  .string({ error: 'Informe um WhatsApp válido.' })
  .optional()
  .transform((value) => value?.replace(PHONE_FORMATTING, '') || undefined)
  .pipe(
    z
      .string()
      .regex(/^\d{10,13}$/, { error: 'Informe o WhatsApp com DDD (só números, 10 a 13 dígitos).' })
      .optional(),
  )

const projectType = z.enum(PROJECT_TYPES, { error: 'Escolha o tipo de projeto.' })

const message = z
  .string({ error: 'Escreva a sua mensagem.' })
  .trim()
  .min(10, { error: 'A mensagem precisa ter pelo menos 10 caracteres.' })
  .max(2000, { error: 'A mensagem pode ter no máximo 2000 caracteres.' })

/**
 * Honeypot: hidden from people, filled by naive bots. The Worker discards
 * submissions where it is not empty before validating anything else.
 */
const website = z.string().max(500).optional()

/** Fields the visitor fills in. */
export const contactInputSchema = z.object({
  name,
  email,
  whatsapp,
  projectType,
  message,
  website,
})

/** Request body of `POST /api/contact`: the form fields plus the Turnstile token. */
export const contactPayloadSchema = contactInputSchema.extend({
  turnstileToken: z
    .string({ error: 'Confirme a verificação anti-spam.' })
    .min(1, { error: 'Confirme a verificação anti-spam.' }),
})

/** Raw form values, before validation (what the inputs hold). */
export type ContactFormValues = z.input<typeof contactInputSchema>

/** Validated and normalized form data. */
export type ContactInput = z.output<typeof contactInputSchema>

/** JSON body the browser sends to the Worker. */
export type ContactPayload = z.input<typeof contactPayloadSchema>

export type ContactField = keyof ContactPayload

/** First error message of each invalid field, e.g. `{ email: 'Informe um e-mail válido.' }`. */
export type ContactFieldErrors = Partial<Record<ContactField, string>>

/**
 * Body of every `POST /api/contact` response. `errors` only comes with 422;
 * `error` is a generic pt-BR message, never internal details.
 */
export type ContactApiResponse =
  { ok: true } | { ok: false; error: string; errors?: ContactFieldErrors }

/** Turns a Zod error into one message per field (the first one), for the form and the 422 body. */
export function fieldErrors(error: z.ZodError): ContactFieldErrors {
  const { fieldErrors: all } = z.flattenError(error)
  const result: ContactFieldErrors = {}
  for (const [field, messages] of Object.entries(all) as [ContactField, string[] | undefined][]) {
    const first = messages?.[0]
    if (first) result[field] = first
  }
  return result
}
