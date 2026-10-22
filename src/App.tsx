import { PageShell } from '@/components/layout/PageShell'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { hero } from '@/data/hero'
import { site } from '@/data/site'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

/**
 * Section skeletons so anchors and smooth scroll can be tested.
 * Temporary: each one becomes a real component in Sprint 2.
 */
const SECTION_SKELETONS = [
  { id: 'servicos', number: '01', title: 'Serviços' },
  { id: 'portfolio', number: '02', title: 'Portfólio' },
  { id: 'como-funciona', number: '03', title: 'Como funciona' },
  { id: 'precos', number: '04', title: 'Preços' },
  { id: 'stack', number: '05', title: 'Stack' },
  { id: 'faq', number: '06', title: 'Perguntas frequentes' },
  { id: 'contato', number: '07', title: 'Contato' },
] as const

/** Home page. */
export function App() {
  return (
    <PageShell>
      <section className="flex min-h-svh items-center pt-header">
        <Container className="space-y-8 py-24">
          <h1 className="max-w-4xl font-display text-4xl font-medium tracking-display text-balance sm:text-6xl">
            {hero.title}
          </h1>
          <p className="max-w-2xl text-lg text-muted">{hero.subtitle}</p>
          <div className="flex flex-wrap gap-3">
            <Button
              href={buildWhatsAppUrl(site.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              size="lg"
            >
              {hero.primaryCta}
            </Button>
            <Button href="/#portfolio" variant="outline" size="lg">
              {hero.secondaryCta}
            </Button>
          </div>
        </Container>
      </section>

      {SECTION_SKELETONS.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-titulo`}
          className="border-t border-border"
        >
          <Container className="min-h-[60vh] space-y-3 py-24">
            <p className="font-display text-sm text-brand-light">
              {section.number} · {section.title}
            </p>
            <h2
              id={`${section.id}-titulo`}
              className="font-display text-3xl font-medium tracking-display sm:text-5xl"
            >
              {section.title}
            </h2>
            <p className="text-muted">Em construção.</p>
          </Container>
        </section>
      ))}
    </PageShell>
  )
}
