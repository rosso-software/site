import { createContext } from 'react'

export type SmoothScrollApi = {
  /**
   * Scrolls to a section by `id` (below the fixed header) and updates the URL hash.
   * Returns false if the section is not on this page.
   */
  scrollToSection: (id: string) => boolean
  /**
   * Jumps to a scroll position in px, without animation. For positions derived
   * from a ScrollTrigger (e.g. bringing a focused card of the pinned portfolio
   * into view), where a smooth scroll would lag behind the focus.
   */
  scrollTo: (top: number) => void
  /** Pauses smooth scrolling (e.g. while a modal or the intro is open), even before Lenis exists. */
  stop: () => void
  /** Resumes smooth scrolling. */
  start: () => void
}

export const SmoothScrollContext = createContext<SmoothScrollApi | null>(null)
