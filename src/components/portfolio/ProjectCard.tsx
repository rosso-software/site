import { ProjectImage } from '@/components/portfolio/ProjectImage'
import { Badge } from '@/components/ui/Badge'
import type { Project } from '@/data/projects'
import { cn } from '@/lib/cn'
import { formatCounter } from '@/lib/format'

type Props = {
  project: Project
  /** 1-based position, shown as "01" on the image. */
  index: number
}

/**
 * Rendered width for `srcset`. On the pinned desktop track the card is at most
 * 76vw (`--spacing-portfolio-card`); the reduced-motion list is the column,
 * under 72rem. Below `lg` the card fills the container (2rem side padding from
 * `sm`, 1.25rem below).
 */
const IMAGE_SIZES =
  '(min-width: 1024px) min(76vw, 72rem), (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2.5rem)'

/**
 * On the pinned desktop track the image is shown at 16:9 (`object-cover`,
 * centered): the 16:10 artwork loses 5% at the top and 5% at the bottom,
 * exactly its safety margin, so the card can stay large on short screens.
 * Elsewhere (mobile, reduced motion) the artwork is shown whole, at 16:10.
 */
const PINNED_IMAGE = 'lg:motion-safe:aspect-video lg:motion-safe:object-cover'

/**
 * Portfolio card: one bordered block with the artwork full-bleed on top and a
 * compact info strip inside it (name and category pill, a one-line
 * description, and a round arrow button when the project has a destination).
 * The project number sits on the image's top-left corner, and the concept
 * label on its top-right corner, always visible.
 *
 * When there is a destination (`href`, else `url`), the arrow's link is
 * stretched over the whole card, so the card is clickable and gets hover and
 * press feedback; without one, nothing suggests a click.
 */
export function ProjectCard({ project, index }: Props) {
  const destination = project.href ?? project.url
  const clickable = Boolean(destination)

  return (
    <article
      className={cn(
        'relative flex flex-col overflow-hidden rounded-md border border-border bg-surface',
        clickable &&
          'group/card transition-[border-color,scale] duration-300 ease-out hover:border-brand active:scale-[0.99] has-[a:focus-visible]:border-brand motion-reduce:active:scale-100',
      )}
    >
      <div className="relative overflow-hidden">
        <ProjectImage
          picture={project.image}
          alt={project.imageAlt}
          sizes={IMAGE_SIZES}
          className={cn(
            PINNED_IMAGE,
            clickable &&
              'transition-transform duration-500 ease-out group-hover/card:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover/card:scale-100',
          )}
        />
        <span
          aria-hidden="true"
          className="absolute top-4 left-4 rounded-full bg-bg/80 px-2.5 py-1 font-display text-xs text-brand-light tabular-nums"
        >
          {formatCounter(index)}
        </span>
        {project.isConcept && (
          <Badge variant="neutral" className="absolute top-4 right-4 bg-bg/80">
            Projeto conceito
          </Badge>
        )}
      </div>

      <div className="flex items-center gap-4 border-t border-border p-4 sm:px-5">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 lg:motion-safe:flex-nowrap">
            {/* The name wins the line: on the pinned track it keeps up to 60% and the pill gives way first. */}
            <h3 className="max-w-full font-display text-xl font-medium tracking-heading lg:motion-safe:max-w-[60%] lg:motion-safe:shrink-0 lg:motion-safe:truncate">
              {project.name}
            </h3>
            {/* One line with an ellipsis when it does not fit (the full text stays in the DOM). */}
            <span className="max-w-full min-w-0 truncate rounded-full border border-border px-2.5 py-0.5 text-[0.6875rem] font-medium tracking-[0.12em] text-muted uppercase">
              {project.category}
            </span>
          </div>
          {/* CSS clamp (the full text stays in the DOM): 3 lines on mobile, 1 on the pinned track. */}
          <p className="line-clamp-3 text-sm text-pretty text-muted lg:motion-safe:line-clamp-1">
            {project.description}
          </p>
        </div>

        {destination && <CardLink href={destination} name={project.name} />}
      </div>
    </article>
  )
}

type CardLinkProps = {
  href: string
  name: string
}

/**
 * Round arrow button. Its `::after` covers the whole card (the article is the
 * positioned ancestor), so a click anywhere on the card follows the link while
 * the accessible name stays on one link. External addresses open in a new tab.
 */
function CardLink({ href, name }: CardLinkProps) {
  const external = /^https?:\/\//.test(href)

  return (
    <a
      href={href}
      {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border text-fg transition-colors duration-300 group-hover/card:border-brand group-hover/card:bg-brand after:absolute after:inset-0 after:content-['']"
    >
      <span className="sr-only">
        Ver projeto {name}
        {external && ' (abre em nova aba)'}
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-4 transition-transform duration-300 ease-out group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover/card:translate-0"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 17 17 7M8 7h9v9" />
      </svg>
    </a>
  )
}
