import { Contact } from '@/components/contact/Contact'
import { Faq } from '@/components/faq/Faq'
import { Hero } from '@/components/hero/Hero'
import { IntroOverlay } from '@/components/intro/IntroOverlay'
import { PageShell } from '@/components/layout/PageShell'
import { Portfolio } from '@/components/portfolio/Portfolio'
import { Pricing } from '@/components/pricing/Pricing'
import { Process } from '@/components/process/Process'
import { Services } from '@/components/services/Services'

/** Home page: brand intro, then the hero followed by the numbered sections, in page order. */
export function App() {
  return (
    <PageShell overlay={<IntroOverlay />}>
      <Hero />
      <Services />
      <Portfolio />
      <Process />
      <Pricing />
      <Faq />
      <Contact />
    </PageShell>
  )
}
