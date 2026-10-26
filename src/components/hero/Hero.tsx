import { useRef } from 'react'

import { RossoSymbol } from '@/components/brand/RossoSymbol'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { hero } from '@/data/hero'
import { sections } from '@/data/sections'
import { site } from '@/data/site'
import { useSectionLinkHandler } from '@/hooks/useSmoothScroll'
import { gsap, useGSAP } from '@/lib/animation/gsap'
import { isMotionGateActive } from '@/lib/animation/motionGate'
import { DURATION, EASE, MEDIA, REVEAL_FROM, REVEAL_TO } from '@/lib/animation/presets'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

/** Gap between the hero items revealed after the headline. */
const HERO_STAGGER = 0.12

/**
 * Section 00: headline, calls to action and the large outlined symbol.
 *
 * Motion: the symbol is drawn stroke by stroke on load while the subtitle,
 * CTAs and scroll hint (`data-hero-reveal`) come in. The `h1` is never hidden:
 * it is the LCP element (ADR-009). On desktop the symbol drifts with the scroll.
 */
export function Hero() {
  const handleSectionClick = useSectionLinkHandler()
  const portfolioId = sections.portfolio.id

  const sectionRef = useRef<HTMLElement>(null)
  const rPathRef = useRef<SVGPathElement>(null)
  const sPathRef = useRef<SVGPathElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Intro. Depends only on the motion preference, so resizing never replays it.
      mm.add(MEDIA.motionOk, () => {
        if (!isMotionGateActive()) return

        const intro = gsap.timeline({ defaults: { ease: EASE.inOut } })
        const paths = [rPathRef.current, sPathRef.current].filter((path) => path !== null)
        paths.forEach((path, index) => {
          // Dash as long as the path, offset by the same amount: fully hidden.
          // Bringing the offset to 0 draws the stroke from its start.
          const length = path.getTotalLength()
          gsap.set(path, {
            strokeDasharray: `${length} ${length}`,
            strokeDashoffset: length,
            opacity: 1,
          })
          // The "s" starts halfway through the "r".
          const position = index === 0 ? 0 : `-=${DURATION.draw / 2}`
          intro.to(path, { strokeDashoffset: 0, duration: DURATION.draw }, position)
        })

        intro.fromTo(
          '[data-hero-reveal]',
          REVEAL_FROM,
          { ...REVEAL_TO, stagger: HERO_STAGGER },
          0.3,
        )
      })

      mm.add(MEDIA.motionOk, () => {
        // Scroll hint: a slow pulse on its line, then it fades out as soon as the page scrolls.
        gsap.fromTo(
          '[data-hero-hint-line]',
          { scaleX: 0.4, opacity: 0.5 },
          {
            scaleX: 1,
            opacity: 1,
            duration: DURATION.slow,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
          },
        )
        gsap.to('[data-hero-hint]', {
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: '+=120',
            scrub: true,
          },
        })
      })

      // Parallax only on desktop, where the symbol is large and beside the text.
      mm.add(`${MEDIA.motionOk} and ${MEDIA.desktop}`, () => {
        gsap.to('[data-hero-symbol]', {
          yPercent: 20,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-titulo"
      className="relative flex min-h-svh flex-col pt-header"
    >
      <Container className="grid flex-1 items-center gap-12 py-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
        <div className="order-2 space-y-8 lg:order-1">
          <h1
            id="hero-titulo"
            className="max-w-4xl font-display text-4xl leading-[1.05] font-medium tracking-display text-balance sm:text-6xl lg:text-7xl"
          >
            {hero.title}
          </h1>
          <p data-hero-reveal className="max-w-2xl text-lg text-pretty text-muted sm:text-xl">
            {hero.subtitle}
          </p>
          <div data-hero-reveal className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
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
          <RossoSymbol
            pathRefs={{ r: rPathRef, s: sPathRef }}
            className="h-24 w-auto text-brand sm:h-32 lg:h-80 xl:h-96"
          />
        </div>
      </Container>

      {/* Three layers so the intro, the scroll fade and the pulse never animate the same property. */}
      <div data-hero-hint>
        <Container className="pb-8">
          <p
            data-hero-reveal
            className="flex items-center gap-3 text-xs tracking-widest text-muted uppercase"
          >
            <span
              data-hero-hint-line
              aria-hidden="true"
              className="h-px w-10 origin-left bg-border"
            />
            {hero.scrollHint}
          </p>
        </Container>
      </div>
    </section>
  )
}
