import { Contact } from '@/components/contact/Contact'
import { PageShell } from '@/components/layout/PageShell'
import { Portfolio } from '@/components/portfolio/Portfolio'
import { Pricing } from '@/components/pricing/Pricing'
import { pricingPlans } from '@/data/pricing'
import { projects } from '@/data/projects'
import { manyProjects, oneProject, worstPlans, worstProjects } from '@/dev/fixtures'

/** Datasets of the toggle, chosen by `?data=` (a reload keeps the selection). */
const DATASETS = {
  demo: { label: 'Demo', projects, plans: pricingPlans },
  worst: { label: 'Pior caso', projects: worstProjects, plans: worstPlans },
  one: { label: '1 projeto', projects: oneProject, plans: pricingPlans },
  many: { label: '9 projetos', projects: manyProjects, plans: pricingPlans },
} as const

type DatasetKey = keyof typeof DATASETS

function currentDataset(): DatasetKey {
  const key = new URLSearchParams(window.location.search).get('data')
  return key && key in DATASETS ? (key as DatasetKey) : 'worst'
}

/**
 * Dev-only break-ui page: the portfolio, pricing and contact sections fed
 * with worst-case fixtures. Not a Vite build input, so it never ships; served
 * by `npm run dev` at `/dev/worst-case.html`.
 */
export function WorstCasePage() {
  const key = currentDataset()
  const dataset = DATASETS[key]

  return (
    <>
      <PageShell>
        <Portfolio projects={[...dataset.projects]} />
        <Pricing plans={[...dataset.plans]} />
        <Contact />
      </PageShell>

      {/* Dev chrome, not part of the design under test: plain and out of the way. */}
      <nav
        aria-label="Conjunto de dados"
        className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-1 rounded-full bg-surface-2 p-1 font-sans text-xs"
      >
        {(Object.keys(DATASETS) as DatasetKey[]).map((option) => (
          <a
            key={option}
            href={`?data=${option}`}
            aria-current={option === key ? 'page' : undefined}
            className={
              option === key ? 'rounded-full bg-fg px-3 py-1.5 text-bg' : 'px-3 py-1.5 text-muted'
            }
          >
            {DATASETS[option].label}
          </a>
        ))}
      </nav>
    </>
  )
}
