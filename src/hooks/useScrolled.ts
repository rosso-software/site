import { useEffect, useState } from 'react'

/**
 * Whether the page is scrolled past `threshold` pixels. Starts as `false`
 * (also on the server) and syncs on mount.
 */
export function useScrolled(threshold = 8): boolean {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > threshold)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [threshold])

  return scrolled
}
