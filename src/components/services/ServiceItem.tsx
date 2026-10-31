import type { Service } from '@/data/services'

type Props = {
  service: Service
  /** 1-based position, shown as "01". */
  index: number
}

/**
 * One service as an editorial row: number and title on the left, description
 * and what it covers on the right (stacked on mobile). No box and no hover:
 * the row is not a link, so nothing should suggest it can be clicked.
 */
export function ServiceItem({ service, index }: Props) {
  return (
    <article className="grid gap-6 py-10 lg:grid-cols-12 lg:gap-x-12 lg:py-14">
      <div className="flex items-baseline gap-5 lg:col-span-5">
        <span aria-hidden="true" className="font-display text-sm text-brand-light tabular-nums">
          {String(index).padStart(2, '0')}
        </span>
        <h3 className="font-display text-3xl font-medium tracking-display text-balance sm:text-4xl">
          {service.title}
        </h3>
      </div>
      <p className="text-pretty text-muted sm:text-lg lg:col-span-4">{service.description}</p>
      <ul className="space-y-2.5 text-sm lg:col-span-3 lg:pt-1">
        {service.items.map((item) => (
          <li key={item} className="flex gap-3">
            <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
            {item}
          </li>
        ))}
      </ul>
    </article>
  )
}
