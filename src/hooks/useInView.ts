import { type RefObject, useEffect, useState } from 'react'

type Options = {
  /** Grows the viewport for the check, e.g. `'800px 0px'` triggers 800px before the element shows up. */
  rootMargin?: string
}

/**
 * Becomes `true` once the element enters the (extended) viewport, and stays
 * `true`. Starts as `false`, also on the server, so the prerendered markup and
 * the first client render match. IntersectionObserver is in every supported
 * browser (Safari 12.1+), so there is no fallback.
 */
export function useInView(ref: RefObject<Element | null>, { rootMargin = '0px' }: Options = {}) {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element || inView) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, rootMargin, inView])

  return inView
}
