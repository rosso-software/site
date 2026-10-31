import { PricingCard } from '@/components/pricing/PricingCard'
import { Section } from '@/components/ui/Section'
import { pricingNotice, pricingPlans, type PricingPlan } from '@/data/pricing'
import { sections } from '@/data/sections'
import { cn } from '@/lib/cn'

type Props = {
  /** Plans to show; defaults to `src/data/pricing.ts` (the dev worst-case page passes fixtures). */
  plans?: PricingPlan[]
}

/** Static class names (Tailwind only generates what it finds in the source). */
const LG_ORDER = [
  'lg:order-1',
  'lg:order-2',
  'lg:order-3',
  'lg:order-4',
  'lg:order-5',
  'lg:order-6',
]

/**
 * Desktop position of each plan: the featured one goes to the middle of the
 * row, the others keep their data order around it. On mobile the data order
 * stays (featured first, as it is the most popular).
 */
function desktopOrder(plans: PricingPlan[]): Map<string, string> {
  const featured = plans.find((plan) => plan.featured)
  const others = plans.filter((plan) => plan !== featured)
  if (featured) others.splice(Math.floor(others.length / 2), 0, featured)
  return new Map(others.map((plan, index) => [plan.id, LG_ORDER[index] ?? '']))
}

/**
 * Section 04: launch notice and the pricing cards. Three plans: one row of
 * three columns from `lg`, the featured plan in the middle; a single column
 * below `lg` (two columns would leave the third card alone on its row). The
 * notice is a plain line of text: as a pill it wrapped into a two-line capsule
 * on phones and crowded the featured card's badge.
 */
export function Pricing({ plans = pricingPlans }: Props) {
  const order = desktopOrder(plans)

  return (
    <Section section={sections.pricing} spacing="loose" divider>
      <div className="space-y-14">
        <p data-reveal className="flex items-start gap-3 text-sm text-brand-light">
          <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
          {pricingNotice}
        </p>
        {/* Each card spans four subgrid rows, so its parts line up across the row. */}
        <ul className="grid grid-cols-1 gap-x-6 gap-y-12 lg:grid-cols-3">
          {plans.map((plan) => (
            <li
              key={plan.id}
              data-reveal
              className={cn('row-span-4 grid grid-rows-subgrid', order.get(plan.id))}
            >
              <PricingCard plan={plan} />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
