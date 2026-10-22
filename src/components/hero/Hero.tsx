import { RossoSymbol } from '@/components/brand/RossoSymbol'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { hero } from '@/data/hero'
import { sections } from '@/data/sections'
import { site } from '@/data/site'
import { useSectionLinkHandler } from '@/hooks/useSmoothScroll'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

/**
 * Section 00: headline, calls to action and the large outlined symbol.
 * Static for now; the symbol draw and parallax come in Sprint 3
 * (`data-hero-symbol` is the hook for that).
 */
export function Hero() {
  const handleSectionClick = useSectionLinkHandler()
  const portfolioId = sections.portfolio.id

  return (
    <section aria-labelledby="hero-titulo" className="relative flex min-h-svh flex-col pt-header">
      <Container className="grid flex-1 items-center gap-12 py-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
        <div className="order-2 space-y-8 lg:order-1">
          <h1
            id="hero-titulo"
            className="max-w-4xl font-display text-4xl leading-[1.05] font-medium tracking-display text-balance sm:text-6xl lg:text-7xl"
          >
            {hero.title}
          </h1>
          <p className="max-w-2xl text-lg text-pretty text-muted sm:text-xl">{hero.subtitle}</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button
              href={buildWhatsAppUrl(site.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              size="lg"
            >
              {hero.primaryCta}
              <span className="sr-only"> (abre o WhatsApp em nova aba)</span>
            </Button>
            <Button
              href={`/#${portfolioId}`}
              onClick={(event) => handleSectionClick(event, portfolioId)}
              variant="outline"
              size="lg"
            >
              {hero.secondaryCta}
            </Button>
          </div>
        </div>

        <div data-hero-symbol className="order-1 lg:order-2">
          <RossoSymbol className="h-24 w-auto text-brand sm:h-32 lg:h-80 xl:h-96" />
        </div>
      </Container>

      <Container className="pb-8">
        <p className="flex items-center gap-3 text-xs tracking-widest text-muted uppercase">
          <span aria-hidden="true" className="h-px w-10 bg-border" />
          {hero.scrollHint}
        </p>
      </Container>
    </section>
  )
}
