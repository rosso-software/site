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
    <Section section={sections.contact} spacing="loose" divider>
      <div className="grid gap-14 lg:grid-cols-2 lg:items-start lg:gap-12">
        {/*
         * The main channel is set as a statement, not as a second card next to
         * the form: title first, then the reply-time promise and the button.
         * Sticky on desktop, so it stays in view while the form is filled in.
         */}
        <div
          data-reveal
          className="flex flex-col gap-8 border-l border-brand pl-6 sm:pl-10 lg:sticky lg:top-[calc(var(--spacing-header)+3rem)]"
        >
          <div className="space-y-4">
            <h3 className="font-display text-3xl font-medium tracking-display text-balance sm:text-4xl">
              {contact.whatsappTitle}
            </h3>
            <p className="text-lg text-pretty text-muted">{contact.whatsappText}</p>
            <p className="text-pretty text-muted">{contact.intro}</p>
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
