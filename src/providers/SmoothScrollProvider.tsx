import type Lenis from 'lenis'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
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

  useEffect(() => {
    if (reducedMotion) return

    const { lenis, destroy } = createLenis()
    lenisRef.current = lenis
    return () => {
      destroy()
      lenisRef.current = null
    }
  }, [reducedMotion])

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
      stop: () => lenisRef.current?.stop(),
      start: () => lenisRef.current?.start(),
    }),
    [],
  )

  return <SmoothScrollContext value={api}>{children}</SmoothScrollContext>
}
