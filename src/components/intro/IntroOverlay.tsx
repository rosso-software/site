import { useRef } from 'react'

import { RossoSymbol } from '@/components/brand/RossoSymbol'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/animation/gsap'
import { finishIntro, isIntroPending, markIntroSeen, revealSite } from '@/lib/animation/motionGate'
import { EASE, INTRO, MEDIA } from '@/lib/animation/presets'

/** Any of these ends the intro at once. */
const SKIP_EVENTS = ['pointerdown', 'keydown', 'wheel'] as const

/**
 * Brand intro (ADR-018): a black overlay where the symbol is drawn, undrawn,
 * and then lifted like a curtain to uncover the page.
 *
 * The page is rendered underneath from the first paint (the hero h1 stays the
 * LCP element). The overlay only shows under `.js-intro`, set before first
 * paint on the first visit of the session (motionGate.ts), so without JS, with
 * reduced motion or on later visits it never appears. It holds nothing
 * focusable and is hidden from assistive tech.
 */
export function IntroOverlay() {
  const { stop, start } = useSmoothScroll()

  const overlayRef = useRef<HTMLDivElement>(null)
  const rPathRef = useRef<SVGPathElement>(null)
  const sPathRef = useRef<SVGPathElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MEDIA.motionOk, () => {
        if (!isIntroPending()) return

        markIntroSeen()
        stop()

        const removeSkipListeners = () =>
          SKIP_EVENTS.forEach((type) => window.removeEventListener(type, skip))

        const intro = gsap.timeline({
          onComplete() {
            removeSkipListeners()
            finishIntro()
            start()
            ScrollTrigger.refresh()
          },
        })
        const skip = () => intro.progress(1)

        // A late hydration (slow network) goes straight to the curtain: the
        // visitor has already waited on a black screen for the download.
        if (performance.now() < INTRO.lateStartMs) {
          const strokes = [rPathRef.current, sPathRef.current]
            .filter((path) => path !== null)
            .map((path) => ({ path, length: path.getTotalLength() }))

          strokes.forEach(({ path, length }, index) => {
            // Dash as long as the path, offset by the same amount: fully hidden.
            // Bringing the offset to 0 draws the stroke from its start.
            gsap.set(path, {
              strokeDasharray: `${length} ${length}`,
              strokeDashoffset: length,
              opacity: 1,
            })
            // The "s" starts halfway through the "r".
            intro.to(
              path,
              { strokeDashoffset: 0, duration: INTRO.drawLetter, ease: EASE.inOut },
              (index * INTRO.drawLetter) / 2,
            )
          })

          // Undraw both letters together, after a short hold.
          strokes.forEach(({ path, length }, index) => {
            intro.to(
              path,
              { strokeDashoffset: length, duration: INTRO.undraw, ease: 'power2.in' },
              index === 0 ? `+=${INTRO.hold}` : '<',
            )
          })
        }

        intro.to(overlayRef.current, {
          yPercent: -100,
          duration: INTRO.curtain,
          ease: EASE.curtain,
        })
        // The hero entrance starts while the curtain is still rising.
        intro.call(revealSite, undefined, `<${INTRO.curtain * INTRO.revealAt}`)

        SKIP_EVENTS.forEach((type) => window.addEventListener(type, skip, { passive: true }))

        // Only listeners and the scroll lock. `.js-intro` stays: in StrictMode
        // the effect runs again and must find the intro still pending.
        return () => {
          removeSkipListeners()
          start()
        }
      })
    },
    { scope: overlayRef },
  )

  return (
    <div
      ref={overlayRef}
      data-intro
      aria-hidden="true"
      className="fixed inset-0 z-50 items-center justify-center bg-bg"
    >
      <RossoSymbol
        pathRefs={{ r: rPathRef, s: sPathRef }}
        className="h-24 w-auto text-brand sm:h-32"
      />
    </div>
  )
}
