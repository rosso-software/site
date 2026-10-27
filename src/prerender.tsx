/**
 * Server entry used only at build time by `scripts/prerender.ts` (ADR-004,
 * plan B). It renders each page to an HTML string; nothing here reaches the
 * client bundle.
 */
import { StrictMode, type ReactNode } from 'react'
import { renderToString } from 'react-dom/server'

import outfitUrl from '@fontsource/outfit/files/outfit-latin-400-normal.woff2?url'
import interItalicUrl from '@fontsource-variable/inter/files/inter-latin-opsz-italic.woff2?url'
import interUrl from '@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2?url'

import { App } from '@/App'
import { PrivacyPage } from '@/privacy/PrivacyPage'

export type PrerenderPage = {
  /** HTML file in the client build output that receives the markup. */
  file: string
  render: () => string
}

const render = (page: ReactNode) => () => renderToString(<StrictMode>{page}</StrictMode>)

export const pages: PrerenderPage[] = [
  { file: 'index.html', render: render(<App />) },
  { file: 'privacidade.html', render: render(<PrivacyPage />) },
]

/**
 * Fonts used above the fold, preloaded in every page: Inter (text and the
 * hero h1, whose highlight is italic) and Outfit 400 (logo in the header).
 * The `?url` imports resolve to the same hashed files the client CSS references.
 */
export const fontPreloads: string[] = [interUrl, interItalicUrl, outfitUrl]
