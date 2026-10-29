import { lazy, Suspense, useRef } from 'react'

import { ContactFormSkeleton } from '@/components/contact/ContactFormSkeleton'
import { FormLoadBoundary } from '@/components/contact/FormLoadBoundary'
import { Button } from '@/components/ui/Button'
import { Section } from '@/components/ui/Section'
import { contact } from '@/data/contact'
import { sections } from '@/data/sections'
import { site } from '@/data/site'
import { useInView } from '@/hooks/useInView'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

// Zod and Turnstile stay out of the initial bundle: the chunk loads only when
// the section gets close (brief §6).
const ContactForm = lazy(() =>
  import('@/components/contact/ContactForm').then((module) => ({ default: module.ContactForm })),
)

/** Starts loading the form well before it scrolls into view. */
const PRELOAD_MARGIN = '800px 0px'

/**
 * Section 06: WhatsApp (main channel) side by side with the e-mail form.
 * The prerendered page ships a same-size skeleton; the real form replaces it
 * once the section is near the viewport.
 */
export function Contact() {
  const formSlotRef = useRef<HTMLDivElement>(null)
  const loadForm = useInView(formSlotRef, { rootMargin: PRELOAD_MARGIN })

  return (
    <Section section={sections.contact}>
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-8">
        {/* Sticky on desktop: the main channel stays in view while the form is filled in. */}
        <div
          data-reveal
          className="flex flex-col gap-8 rounded-2xl border border-brand bg-surface p-6 sm:p-10 lg:sticky lg:top-[calc(var(--spacing-header)+2rem)]"
        >
          <p className="text-lg text-pretty text-muted">{contact.intro}</p>
          <div className="space-y-3">
            <h3 className="font-display text-2xl font-medium tracking-display sm:text-3xl">
              {contact.whatsappTitle}
            </h3>
            <p className="text-muted">{contact.whatsappText}</p>
          </div>
          <Button
            href={buildWhatsAppUrl(site.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            size="lg"
            className="w-full sm:w-auto sm:self-start"
          >
            {contact.whatsappCta}
            <span className="sr-only"> (abre o WhatsApp em nova aba)</span>
          </Button>
        </div>

        <div ref={formSlotRef} data-reveal className="space-y-6">
          {loadForm ? (
            <FormLoadBoundary fallback={<ContactFormSkeleton message={contact.form.loadFailed} />}>
              <Suspense fallback={<ContactFormSkeleton />}>
                <ContactForm />
              </Suspense>
            </FormLoadBoundary>
          ) : (
            <ContactFormSkeleton />
          )}
          <p className="text-sm text-muted">
            {contact.emailLabel}{' '}
            <a
              href={`mailto:${site.email}`}
              className="text-fg underline decoration-border underline-offset-4 transition-colors hover:text-brand-light"
            >
              {site.email}
            </a>
          </p>
        </div>
      </div>
    </Section>
  )
}
