import { sectionHeadingId, type SectionMeta } from '@/data/sections'
import { cn } from '@/lib/cn'

type Props = {
  section: SectionMeta
  /** `lg` for full-width headings; `md` for the narrower column of split sections. */
  size?: 'lg' | 'md'
  className?: string
}

/**
 * The `h2` sits between the hero headline and the body on a clear step of the
 * scale (up to 72px, 56px in split sections), instead of one size for every
 * heading on the page.
 */
const TITLE_SIZES = {
  lg: 'text-[clamp(2.25rem,5vw,4.5rem)] leading-[1.02]',
  md: 'text-[clamp(2.25rem,3.6vw,3.5rem)] leading-[1.05]',
} as const

/**
 * Section eyebrow ("01 · Serviços"), `h2` title and optional intro. The block
 * is revealed on scroll as one unit: three staggered pieces per heading made
 * every section enter the same way.
 */
export function SectionHeading({ section, size = 'lg', className }: Props) {
  return (
    <header data-reveal className={cn('max-w-4xl space-y-5', className)}>
      <p className="font-display text-sm tracking-wide text-brand-light">
        {section.number} <span aria-hidden="true">·</span> {section.label}
      </p>
      <h2
        id={sectionHeadingId(section.id)}
        className={cn('font-display font-medium tracking-display text-balance', TITLE_SIZES[size])}
      >
        {section.title}
      </h2>
      {section.intro && (
        <p className="max-w-2xl text-base text-pretty text-muted sm:text-lg">{section.intro}</p>
      )}
    </header>
  )
}
