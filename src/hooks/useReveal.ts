import type { RefObject } from 'react'

import { gsap, ScrollTrigger, useGSAP } from '@/lib/animation/gsap'
import { isMotionGateActive } from '@/lib/animation/motionGate'
import { MEDIA, REVEAL_FROM, REVEAL_TO, STAGGER } from '@/lib/animation/presets'

/**
 * Scroll reveal for every `[data-reveal]` inside `scope`: fade + small rise,
 * once, when the element enters the viewport. Elements that enter together
 * (a row of cards) are batched and staggered, so no extra markup is needed.
 *
 * Skipped with reduced motion and when the motion gate is already off
 * (content visible, see `isMotionGateActive`). Only the motion preference is a
 * condition: a desktop/mobile switch would revert and replay the reveals.
 */
export function useReveal(scope: RefObject<HTMLElement | null>): void {
  useGSAP(
    () => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]', scope.current)
      if (targets.length === 0) return

      const mm = gsap.matchMedia()
      mm.add(MEDIA.motionOk, () => {
        if (!isMotionGateActive()) return

        gsap.set(targets, REVEAL_FROM)
        ScrollTrigger.batch(targets, {
          start: 'top 85%',
          once: true,
          onEnter: (batch) => gsap.to(batch, { ...REVEAL_TO, stagger: STAGGER, overwrite: true }),
        })
      })
    },
    { scope },
  )
}
