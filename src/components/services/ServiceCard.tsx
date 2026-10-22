import type { Service } from '@/data/services'

type Props = {
  service: Service
  /** 1-based position, shown as "01". */
  index: number
}

/** Service card: number, title, description and what it covers. */
export function ServiceCard({ service, index }: Props) {
  return (
    <article className="flex h-full flex-col gap-6 rounded-2xl border border-border bg-surface p-8 transition-colors duration-300 hover:border-brand">
      <p aria-hidden="true" className="font-display text-sm text-brand-light">
        {String(index).padStart(2, '0')}
      </p>
      <div className="space-y-3">
        <h3 className="font-display text-2xl font-medium tracking-display">{service.title}</h3>
        <p className="text-pretty text-muted">{service.description}</p>
      </div>
      <ul className="mt-auto space-y-2 border-t border-border pt-6 text-sm">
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
