import { PageShell } from '@/components/layout/PageShell'
import { Container } from '@/components/ui/Container'
import { site } from '@/data/site'

/** /privacidade. Placeholder until the LGPD text lands in Sprint 4. */
export function PrivacyPage() {
  return (
    <PageShell>
      <Container className="min-h-[70vh] space-y-6 pt-[calc(var(--spacing-header)+4rem)] pb-24">
        <h1 className="font-display text-4xl font-medium tracking-display sm:text-5xl">
          Política de Privacidade
        </h1>
        <p className="max-w-2xl text-muted">
          Em breve. Enquanto isso, dúvidas sobre os seus dados podem ser enviadas para{' '}
          <a href={`mailto:${site.email}`} className="text-brand-light hover:underline">
            {site.email}
          </a>
          .
        </p>
      </Container>
    </PageShell>
  )
}
