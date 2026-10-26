import { sectionHeadingId, type SectionMeta } from '@/data/sections'
import { cn } from '@/lib/cn'

type Props = {
  section: SectionMeta
  className?: string
}

/** Section eyebrow ("01 · Serviços"), `h2` title and optional intro, each revealed on scroll. */
export function SectionHeading({ section, className }: Props) {
  return (
    <header className={cn('max-w-3xl space-y-4', className)}>
      <p data-reveal className="font-display text-sm tracking-wide text-brand-light">
        {section.number} <span aria-hidden="true">·</span> {section.label}
      </p>
      <h2
        data-reveal
        id={sectionHeadingId(section.id)}
        className="font-display text-3xl font-medium tracking-display text-balance sm:text-5xl"
      >
        {section.title}
      </h2>
      {section.intro && (
        <p data-reveal className="text-base text-pretty text-muted sm:text-lg">
          {section.intro}
        </p>
      )}
    </header>
  )
}
