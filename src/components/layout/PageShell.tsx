import type { ReactNode } from 'react'

import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { SkipLink } from '@/components/layout/SkipLink'
import { SmoothScrollProvider } from '@/providers/SmoothScrollProvider'

type Props = {
  children: ReactNode
  /** Full-screen layer above the page (the home's brand intro), inside the providers. */
  overlay?: ReactNode
}

/** Shared page frame: providers, skip link, header, `<main>` and footer. */
export function PageShell({ children, overlay }: Props) {
  return (
    <SmoothScrollProvider>
      {overlay}
      <SkipLink />
      <Header />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
    </SmoothScrollProvider>
  )
}
