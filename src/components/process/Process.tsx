import { useRef } from 'react'

import { Section } from '@/components/ui/Section'
import { processSteps } from '@/data/process'
import { sections } from '@/data/sections'
import { gsap, useGSAP } from '@/lib/animation/gsap'
import { isMotionGateActive } from '@/lib/animation/motionGate'
import { DURATION, EASE, MEDIA } from '@/lib/animation/presets'

/** Viewport line (from the top) where the tip of the timeline sits while it draws. */
const TIP = '60%'

/**
 * Section 03: the four-step timeline. The vertical line (`[data-timeline-line]`,
 * top origin) is drawn with `scaleY`, scrubbed so its tip stays at `TIP` on
 * screen; each step number gets a carmine fill (`[data-timeline-dot]`, opacity
 * only) when the tip reaches it, and loses it when scrolling back.
 *
 * The number is white in both states (21:1 on black, 8.4:1 on carmine), so the
 * highlight never lowers its contrast. Without JS or with reduced motion, the
 * line is complete and no step is filled. The motion does not depend on the
 * screen size, so only the motion preference is a condition.
 */
export function Process() {
  const rootRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      const rail = root?.querySelector<HTMLElement>('[data-timeline-rail]')
      if (!root || !rail) return

      const mm = gsap.matchMedia()
      mm.add(MEDIA.motionOk, () => {
        if (!isMotionGateActive()) return

        gsap.fromTo(
          '[data-timeline-line]',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: rail,
              start: `top ${TIP}`,
              end: `bottom ${TIP}`,
              scrub: true,
            },
          },
        )

        gsap.utils.toArray<HTMLElement>('[data-timeline-dot]', root).forEach((dot) => {
          const marker = dot.parentElement
          const step = marker?.closest('li')
          if (!marker || !step) return

          gsap.fromTo(
            dot,
            { opacity: 0 },
            {
              opacity: 1,
              duration: DURATION.fast,
              ease: EASE.out,
              scrollTrigger: {
                trigger: rail,
                // Center of the number, from the top of the rail. `offsetTop`
                // ignores transforms, so the step's reveal `y` does not shift it.
                start: () => {
                  const center = step.offsetTop + marker.offsetTop + marker.offsetHeight / 2
                  return `top+=${center - rail.offsetTop} ${TIP}`
                },
                toggleActions: 'play none none reverse',
                invalidateOnRefresh: true,
              },
            },
          )
        })
      })
    },
    { scope: rootRef },
  )

  return (
    <Section section={sections.process} layout="split">
      <div ref={rootRef} className="relative">
        <div
          data-timeline-rail
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[1.1875rem] w-px bg-border"
        >
          <div data-timeline-line className="h-full w-full origin-top bg-brand" />
        </div>

        <ol className="space-y-12">
          {processSteps.map((step, index) => (
            <li key={step.title} data-reveal className="relative flex gap-6 sm:gap-8">
              <span
                aria-hidden="true"
                className="relative flex size-10 shrink-0 items-center justify-center rounded-full border border-brand bg-bg font-display text-sm text-fg"
              >
                <span
                  data-timeline-dot
                  className="absolute inset-0 rounded-full bg-brand opacity-0"
                />
                <span className="relative">{index + 1}</span>
              </span>
              <div className="space-y-2 pt-1.5">
                <h3 className="font-display text-xl font-medium tracking-heading sm:text-2xl">
                  {step.title}
                </h3>
                <p className="text-pretty text-muted">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
