import { ContactFormSkeleton } from '@/components/contact/ContactFormSkeleton'
import { Button } from '@/components/ui/Button'
import { Section } from '@/components/ui/Section'
import { contact } from '@/data/contact'
import { sections } from '@/data/sections'
import { site } from '@/data/site'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

/**
 * Section 06: WhatsApp (main channel) side by side with the form area.
 * The real form replaces the skeleton in Sprint 4.
 */
export function Contact() {
  return (
    <Section section={sections.contact}>
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div
          data-reveal
          className="flex flex-col gap-8 rounded-2xl border border-brand bg-surface p-6 sm:p-10"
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
          <p className="mt-auto border-t border-border pt-6 text-sm text-muted">
            {contact.emailLabel}{' '}
            <a
              href={`mailto:${site.email}`}
              className="text-fg underline decoration-border underline-offset-4 transition-colors hover:text-brand-light"
            >
              {site.email}
            </a>
          </p>
        </div>

        <div data-reveal>
          <ContactFormSkeleton message={contact.formPlaceholder} />
        </div>
      </div>
    </Section>
  )
}
