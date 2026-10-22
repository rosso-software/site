import Lenis, { type LenisOptions } from 'lenis'

import { gsap, ScrollTrigger } from '@/lib/animation/gsap'

const LENIS_OPTIONS: LenisOptions = {
  // Lower lerp = smoother and slower; 0.1 keeps scrolling responsive.
  lerp: 0.1,
  // Lenis' rAF loop is replaced by GSAP's ticker below.
  autoRaf: false,
}

/**
 * Creates a Lenis instance driven by GSAP's ticker, so smooth scroll and
 * ScrollTrigger share one animation frame loop. Returns the instance and a
 * cleanup function that undoes every side effect.
 */
export function createLenis(): { lenis: Lenis; destroy: () => void } {
  const lenis = new Lenis(LENIS_OPTIONS)

  const offScroll = lenis.on('scroll', ScrollTrigger.update)
  const tick = (time: number) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  // Lag smoothing would make Lenis jump after a long frame.
  gsap.ticker.lagSmoothing(0)

  return {
    lenis,
    destroy() {
      offScroll()
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33) // GSAP defaults
      lenis.destroy()
    },
  }
}
