import { Contact } from '@/components/contact/Contact'
import { Faq } from '@/components/faq/Faq'
import { Hero } from '@/components/hero/Hero'
import { PageShell } from '@/components/layout/PageShell'
import { Portfolio } from '@/components/portfolio/Portfolio'
import { Pricing } from '@/components/pricing/Pricing'
import { Process } from '@/components/process/Process'
import { Services } from '@/components/services/Services'

/** Home page: hero followed by the numbered sections, in page order. */
export function App() {
  return (
    <PageShell>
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
