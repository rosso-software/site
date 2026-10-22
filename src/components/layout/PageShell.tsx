import type { ReactNode } from 'react'

import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { SkipLink } from '@/components/layout/SkipLink'
import { SmoothScrollProvider } from '@/providers/SmoothScrollProvider'

type Props = {
  children: ReactNode
}

/** Shared page frame: providers, skip link, header, `<main>` and footer. */
export function PageShell({ children }: Props) {
  return (
    <SmoothScrollProvider>
      <SkipLink />
      <Header />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
    </SmoothScrollProvider>
  )
}
