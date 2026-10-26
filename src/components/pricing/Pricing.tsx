import { PricingCard } from '@/components/pricing/PricingCard'
import { Badge } from '@/components/ui/Badge'
import { Section } from '@/components/ui/Section'
import { pricingNotice, pricingPlans } from '@/data/pricing'
import { sections } from '@/data/sections'

/** Section 04: launch notice and the pricing cards. */
export function Pricing() {
  return (
    <Section section={sections.pricing}>
      <div className="space-y-8">
        <div data-reveal>
          <Badge variant="brand" className="normal-case">
            {pricingNotice}
          </Badge>
        </div>
        {/* Each card spans four subgrid rows; gap-y separates cards when they wrap. */}
        <ul className="grid gap-x-6 gap-y-10 md:grid-cols-2">
          {pricingPlans.map((plan) => (
            <li key={plan.id} data-reveal className="row-span-4 grid grid-rows-subgrid">
              <PricingCard plan={plan} />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
