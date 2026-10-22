import { ProjectImage } from '@/components/portfolio/ProjectImage'
import { Badge } from '@/components/ui/Badge'
import { Tag } from '@/components/ui/Tag'
import type { Project } from '@/data/projects'

type Props = {
  project: Project
}

/** Desktop cards are 34rem wide in the horizontal track; on mobile they fill the column. */
const IMAGE_SIZES = '(min-width: 1024px) 34rem, (min-width: 640px) 50vw, 100vw'

/** Portfolio card: screenshot, concept label, name, category, stack and link. */
export function ProjectCard({ project }: Props) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="relative border-b border-border">
        <ProjectImage picture={project.image} alt={project.imageAlt} sizes={IMAGE_SIZES} />
        {project.isConcept && (
          <Badge variant="neutral" className="absolute top-4 left-4">
            Projeto conceito
          </Badge>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-5 p-6 sm:p-8">
        <div className="space-y-2">
          <p className="text-sm text-brand-light">{project.category}</p>
          <h3 className="font-display text-2xl font-medium tracking-display">{project.name}</h3>
          <p className="text-pretty text-muted">{project.description}</p>
        </div>

        <ul aria-label="Tecnologias" className="flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <li key={tech}>
              <Tag>{tech}</Tag>
            </li>
          ))}
        </ul>

        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-auto inline-flex items-center gap-2 self-start text-sm font-medium text-fg transition-colors hover:text-brand-light"
          >
            Ver projeto
            <span className="sr-only"> {project.name} (abre em nova aba)</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </a>
        )}
      </div>
    </article>
  )
}
