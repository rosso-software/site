import type { ReactNode } from 'react'

import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { sectionHeadingId, type SectionMeta } from '@/data/sections'
import { cn } from '@/lib/cn'

type Props = {
  section: SectionMeta
  children: ReactNode
  /** Classes for the `<section>` element. */
  className?: string
  /** Classes for the inner container (column width, spacing). */
  containerClassName?: string
}

/**
 * Numbered home page section: anchor, accessible name from its heading,
 * standard spacing and the heading itself.
 */
export function Section({ section, children, className, containerClassName }: Props) {
  return (
    <section
      id={section.id}
      aria-labelledby={sectionHeadingId(section.id)}
      className={cn('border-t border-border py-24 sm:py-32', className)}
    >
      <Container className={cn('space-y-12 sm:space-y-16', containerClassName)}>
        <SectionHeading section={section} />
        {children}
      </Container>
    </section>
  )
}
