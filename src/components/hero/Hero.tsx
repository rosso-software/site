import { Fragment, useRef } from 'react'

import { HeroGrid } from '@/components/hero/HeroGrid'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { hero } from '@/data/hero'
import { sections } from '@/data/sections'
import { site } from '@/data/site'
import { useSectionLinkHandler } from '@/hooks/useSmoothScroll'
import { gsap, useGSAP } from '@/lib/animation/gsap'
import { isIntroPending, isMotionGateActive, onIntroReveal } from '@/lib/animation/motionGate'
import { DURATION, MEDIA, REVEAL_FROM, REVEAL_TO } from '@/lib/animation/presets'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

/** Gap between the hero items revealed after the headline. */
const HERO_STAGGER = 0.12

/** Maximum drift of the background grid toward the pointer, in px. */
const GRID_POINTER_SHIFT = 12

/**
 * Section 00: typographic hero (ADR-018). Eyebrow, headline with a carmine
 * italic highlight, calls to action, over a thin technical grid.
 *
 * Motion: the eyebrow, subtitle, CTAs and scroll hint (`data-hero-reveal`)
 * come in on load, or when the brand intro uncovers the page. The `h1` is
 * never hidden: it is the LCP element (ADR-009). The grid drifts with the
 * scroll, and toward the pointer on desktop.
 */
export function Hero() {
  const handleSectionClick = useSectionLinkHandler()
  const portfolioId = sections.portfolio.id

  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Entrance. Depends only on the motion preference, so resizing never replays it.
      mm.add(MEDIA.motionOk, () => {
        if (!isMotionGateActive()) return

        const waitForIntro = isIntroPending()
        const entrance = gsap.timeline({ paused: waitForIntro })
        entrance.fromTo(
          '[data-hero-reveal]',
          REVEAL_FROM,
          { ...REVEAL_TO, stagger: HERO_STAGGER },
          waitForIntro ? 0 : 0.3,
        )
        if (waitForIntro) return onIntroReveal(() => entrance.play())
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

        // The grid moves slower than the page, for a hint of depth.
        gsap.to('[data-hero-grid-scroll]', {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
      })

      // Pointer drift only with a mouse or trackpad on desktop.
      mm.add(`${MEDIA.motionOk} and ${MEDIA.desktop} and ${MEDIA.finePointer}`, () => {
        const section = sectionRef.current
        const grid = section?.querySelector('[data-hero-grid-pointer]')
        if (!section || !grid) return

        const toX = gsap.quickTo(grid, 'x', { duration: DURATION.base, ease: 'power3' })
        const toY = gsap.quickTo(grid, 'y', { duration: DURATION.base, ease: 'power3' })
        // The hero fills the viewport, so the viewport size stands in for the
        // section's and no layout is read on every move.
        const onPointerMove = (event: PointerEvent) => {
          toX((event.clientX / window.innerWidth - 0.5) * 2 * GRID_POINTER_SHIFT)
          toY((event.clientY / window.innerHeight - 0.5) * 2 * GRID_POINTER_SHIFT)
        }
        section.addEventListener('pointermove', onPointerMove)
        return () => section.removeEventListener('pointermove', onPointerMove)
      })
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-titulo"
      className="relative isolate flex min-h-svh flex-col pt-header"
    >
      <HeroGrid />

      <Container className="flex flex-1 flex-col justify-center gap-10 py-16 lg:gap-14">
        <div className="space-y-6">
          <p data-hero-reveal className="text-xs font-medium tracking-[0.2em] text-muted uppercase">
            {hero.eyebrow}
          </p>
          <h1
            id="hero-titulo"
            className="font-display text-[clamp(3rem,8vw,7.5rem)] leading-[0.95] font-medium tracking-hero text-balance"
          >
            {hero.titleLines.map((line, lineIndex) => (
              <Fragment key={line.map((segment) => segment.text).join('')}>
                {/* Keeps the words apart in the accessible text when lines become blocks. */}
                {lineIndex > 0 && ' '}
                <span className="lg:block">
                  {line.map((segment) =>
                    segment.emphasis ? (
                      <em key={segment.text} className="text-brand-light italic">
                        {segment.text}
                      </em>
                    ) : (
                      <Fragment key={segment.text}>{segment.text}</Fragment>
                    ),
                  )}
                </span>
              </Fragment>
            ))}
          </h1>
        </div>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <p data-hero-reveal className="max-w-xl text-lg text-pretty text-muted sm:text-xl">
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
      </Container>

      {/* Three layers so the entrance, the scroll fade and the pulse never animate the same property. */}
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
