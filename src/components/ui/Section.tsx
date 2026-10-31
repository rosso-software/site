import { useRef, type ReactNode } from 'react'

import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { sectionHeadingId, type SectionMeta } from '@/data/sections'
import { useReveal } from '@/hooks/useReveal'
import { cn } from '@/lib/cn'

/** Vertical padding presets. Sections pick different ones so the page does not beat one rhythm. */
type Spacing = 'compact' | 'base' | 'loose'

const SPACING: Record<Spacing, string> = {
  compact: 'py-20 sm:py-28',
  base: 'py-24 sm:py-32',
  loose: 'py-28 sm:py-40',
}

type Props = {
  section: SectionMeta
  children: ReactNode
  /** Vertical padding preset. */
  spacing?: Spacing
  /** Top hairline. Alternated between sections instead of drawn on every one. */
  divider?: boolean
  /**
   * `stacked`: heading above the content. `split`: on desktop, the heading
   * stays in a sticky left column and the content runs on the right, so text-
   * only sections do not leave half of the screen empty.
   */
  layout?: 'stacked' | 'split'
  /** Classes for the `<section>` element. */
  className?: string
  /** Classes for the inner container (column width, spacing). */
  containerClassName?: string
}

/**
 * Numbered home page section: anchor, accessible name from its heading, a
 * spacing preset and the heading itself. Reveals its own `[data-reveal]`
 * elements on scroll (`useReveal`).
 */
export function Section({
  section,
  children,
  spacing = 'base',
  divider = false,
  layout = 'stacked',
  className,
  containerClassName,
}: Props) {
  const ref = useRef<HTMLElement>(null)
  useReveal(ref)

  const split = layout === 'split'

  return (
    <section
      ref={ref}
      id={section.id}
      aria-labelledby={sectionHeadingId(section.id)}
      className={cn(SPACING[spacing], divider && 'border-t border-border', className)}
    >
      <Container
        className={cn(
          'space-y-12 sm:space-y-16',
          split && 'lg:grid lg:grid-cols-12 lg:space-y-0 lg:gap-x-12',
          containerClassName,
        )}
      >
        <SectionHeading
          section={section}
          size={split ? 'md' : 'lg'}
          className={cn(
            split &&
              'lg:sticky lg:top-[calc(var(--spacing-header)+3rem)] lg:col-span-5 lg:self-start',
          )}
        />
        {split ? <div className="lg:col-span-7">{children}</div> : children}
      </Container>
    </section>
  )
}
