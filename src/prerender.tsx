/**
 * Server entry used only at build time by `scripts/prerender.ts` (ADR-004,
 * plan B). It renders each page to an HTML string and hands over the SEO
 * helpers (ADR-022); nothing here reaches the client bundle.
 */
import { StrictMode, type ReactNode } from 'react'
import { renderToString } from 'react-dom/server'

import outfitUrl from '@fontsource/outfit/files/outfit-latin-400-normal.woff2?url'

import interItalicUrl from '@/assets/fonts/inter-latin-italic-display.woff2?url'
import interUrl from '@/assets/fonts/inter-latin-normal.woff2?url'
import { App } from '@/App'
import { seo, type PageSeo } from '@/data/seo'
import { PrivacyPage } from '@/privacy/PrivacyPage'

export {
  organizationJsonLd,
  renderHeadTags,
  renderJsonLd,
  renderRobots,
  renderSitemap,
} from '@/lib/seo'
export { seo }

export type PrerenderPage = {
  /** HTML file in the client build output that receives the markup. */
  file: string
  seo: PageSeo
  render: () => string
  /**
   * Fonts used above the fold of this page. The `?url` imports resolve to
   * the same hashed files the client CSS references.
   */
  fontPreloads: string[]
  /** Organization/WebSite JSON-LD: only on the home page. */
  structuredData: boolean
}

const render = (page: ReactNode) => () => renderToString(<StrictMode>{page}</StrictMode>)

export const pages: PrerenderPage[] = [
  {
    file: 'index.html',
    seo: seo.pages.home,
    render: render(<App />),
    // Inter (text and the hero h1), its italic (the h1 highlight: without
    // the preload, the late swap reflows the h1, CLS 0.146 in ADR-018) and
    // Outfit 400 (logo in the header).
    fontPreloads: [interUrl, interItalicUrl, outfitUrl],
    structuredData: true,
  },
  {
    file: 'privacidade.html',
    seo: seo.pages.privacy,
    render: render(<PrivacyPage />),
    // No italic on this page.
    fontPreloads: [interUrl, outfitUrl],
    structuredData: false,
  },
]
