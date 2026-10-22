import { useCallback, useContext, type MouseEvent } from 'react'

import { SmoothScrollContext, type SmoothScrollApi } from '@/providers/smoothScrollContext'

/** Access to the smooth-scroll API. Must be used inside `SmoothScrollProvider`. */
export function useSmoothScroll(): SmoothScrollApi {
  const api = useContext(SmoothScrollContext)
  if (!api) throw new Error('useSmoothScroll must be used inside <SmoothScrollProvider>')
  return api
}

const isModifiedClick = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0

/**
 * Click handler for `/#section` links. When the section is on the current
 * page, the default navigation is replaced by `navigate` (smooth scroll by
 * default); elsewhere (e.g. /privacidade) the browser follows the link.
 */
export function useSectionLinkHandler(navigate?: (sectionId: string) => void) {
  const { scrollToSection } = useSmoothScroll()

  return useCallback(
    (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
      if (isModifiedClick(event) || !document.getElementById(sectionId)) return

      event.preventDefault()
      if (navigate) navigate(sectionId)
      else scrollToSection(sectionId)
    },
    [navigate, scrollToSection],
  )
}
