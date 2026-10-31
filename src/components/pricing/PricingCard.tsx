import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DEFAULT_PLAN_CTA, type Price, type PricingPlan } from '@/data/pricing'
import { cn } from '@/lib/cn'
import { formatBRL } from '@/lib/format'
import { buildPlanMessage, buildWhatsAppUrl } from '@/lib/whatsapp'

type Props = {
  plan: PricingPlan
}

/**
 * Pricing card. The featured plan carries more weight than a border: a filled
 * surface, the carmine border, a text badge (ADR-011) and the primary button;
 * the other plans are outlined only.
 * Its four parts (header, price, features, button) sit on rows of the parent
 * grid (`grid-rows-subgrid`), so they line up across cards.
 */
export function PricingCard({ plan }: Props) {
  const ctaLabel = plan.ctaLabel ?? DEFAULT_PLAN_CTA
  const ctaMessage = plan.ctaMessage ?? buildPlanMessage(plan.name)

  return (
    <article
      className={cn(
        'relative row-span-4 grid grid-rows-subgrid gap-8 rounded-md border p-6 sm:p-9 lg:p-7 xl:p-8',
        plan.featured ? 'border-brand bg-surface' : 'border-border',
      )}
    >
      {plan.badge && (
        <Badge
          variant="brand"
          // One line: a long badge text ends in an ellipsis instead of a two-line capsule over the title.
          className="absolute -top-3.5 left-6 block max-w-[calc(100%-3rem)] truncate sm:left-9 lg:left-7 xl:left-8"
        >
          {plan.badge}
        </Badge>
      )}

      <header className="space-y-2">
        <h3 className="font-display text-2xl font-medium tracking-heading">{plan.name}</h3>
        {plan.scope && <p className="text-sm text-muted">{plan.scope}</p>}
      </header>

      <div className="space-y-2">
        <MainPrice price={plan.price} />
        <p className="text-sm text-muted">
          {'note' in plan.monthly ? plan.monthly.note : formatMonthly(plan.monthly)}
        </p>
      </div>

      <ul className="space-y-3 border-t border-border pt-6 text-sm">
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-3">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="mt-0.5 size-4 shrink-0 text-brand-light"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m5 12 5 5 9-10" />
            </svg>
            {feature}
          </li>
        ))}
      </ul>

      <Button
        href={buildWhatsAppUrl(ctaMessage)}
        target="_blank"
        rel="noopener noreferrer"
        variant={plan.featured ? 'primary' : 'outline'}
        // Labels come from data and can be long: they wrap instead of widening the card.
        className="h-auto min-h-10 w-full self-end py-2.5 text-center whitespace-normal"
      >
        {ctaLabel}
        <span className="sr-only"> ({plan.name}, abre o WhatsApp em nova aba)</span>
      </Button>
    </article>
  )
}

type MainPriceProps = {
  price: Price
}

/** Large one-time price, with "a partir de" above and the suffix below. */
function MainPrice({ price }: MainPriceProps) {
  return (
    <p className="flex flex-col">
      {/* When absent, still reserves its line side by side (lg+) so prices line up. */}
      <span className={cn('text-sm text-muted', !price.from && 'hidden lg:invisible lg:block')}>
        a partir de
      </span>
      <span className="font-display text-4xl font-medium tracking-display text-fg sm:text-5xl">
        {formatBRL(price.amount)}
      </span>
      {price.suffix && <span className="text-sm text-muted">{price.suffix}</span>}
    </p>
  )
}

/** Monthly fee as one line: "+ a partir de R$ 59/mês". */
function formatMonthly(price: Price): string {
  const from = price.from ? 'a partir de ' : ''
  return `+ ${from}${formatBRL(price.amount)}/mês`
}
