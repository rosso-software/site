import type Lenis from 'lenis'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { ScrollTrigger } from '@/lib/animation/gsap'
import { createLenis } from '@/lib/animation/lenis'
import { SmoothScrollContext, type SmoothScrollApi } from '@/providers/smoothScrollContext'

type Props = {
  children: ReactNode
}

/**
 * Owns the Lenis instance. Lenis only runs when the user allows motion; with
 * `prefers-reduced-motion: reduce`, scrolling stays native and instant.
 */
export function SmoothScrollProvider({ children }: Props) {
  const reducedMotion = usePrefersReducedMotion()
  const lenisRef = useRef<Lenis | null>(null)
  // A `stop()` can arrive before Lenis exists: the intro calls it from a child
  // layout effect, which runs before this provider's effects.
  const stoppedRef = useRef(false)

  useEffect(() => {
    if (reducedMotion) return

    const { lenis, destroy } = createLenis()
    lenisRef.current = lenis
    if (stoppedRef.current) lenis.stop()
    return () => {
      destroy()
      lenisRef.current = null
    }
  }, [reducedMotion])

  // Trigger positions are measured on mount; web fonts and late images can
  // still shift the layout, so measure again once both have loaded.
  //
  // Direct links to a section (`/#contato`): a refresh scrolls to the top to
  // measure and restores the position recorded before the browser applied the
  // fragment, which cancels the browser's own jump. So, after each of these
  // refreshes, jump to the target again, until the visitor scrolls on their own.
  useEffect(() => {
    let active = true
    let userScrolled = false
    const hashTarget = location.hash
      ? document.getElementById(decodeURIComponent(location.hash.slice(1)))
      : null

    const onUserInput = () => {
      userScrolled = true
    }
    const inputEvents = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
    if (hashTarget) {
      for (const type of inputEvents) {
        window.addEventListener(type, onUserInput, { once: true, passive: true })
      }
    }

    const refresh = () => {
      if (!active) return
      ScrollTrigger.refresh()
      if (!hashTarget || userScrolled) return
      // Both paths honor `scroll-margin-top`, like `scrollToSection`.
      const lenis = lenisRef.current
      if (lenis) lenis.scrollTo(hashTarget, { immediate: true, force: true })
      else hashTarget.scrollIntoView({ block: 'start' })
    }
    void document.fonts.ready.then(refresh)
    if (document.readyState === 'complete') refresh()
    else window.addEventListener('load', refresh, { once: true })
    return () => {
      active = false
      window.removeEventListener('load', refresh)
      for (const type of inputEvents) window.removeEventListener(type, onUserInput)
    }
  }, [])

  const api = useMemo<SmoothScrollApi>(
    () => ({
      scrollToSection(id) {
        const target = document.getElementById(id)
        if (!target) return false

        // Both paths honor `scroll-margin-top` (global.css), which keeps the
        // section clear of the fixed header. No manual offset needed.
        const lenis = lenisRef.current
        if (lenis) lenis.scrollTo(target)
        else target.scrollIntoView({ block: 'start' })
        history.pushState(null, '', `#${id}`)
        return true
      },
      scrollTo(top) {
        const lenis = lenisRef.current
        if (lenis) lenis.scrollTo(top, { immediate: true })
        else window.scrollTo({ top, behavior: 'instant' })
      },
      stop() {
        stoppedRef.current = true
        lenisRef.current?.stop()
      },
      start() {
        stoppedRef.current = false
        lenisRef.current?.start()
      },
    }),
    [],
  )

  return <SmoothScrollContext value={api}>{children}</SmoothScrollContext>
}
