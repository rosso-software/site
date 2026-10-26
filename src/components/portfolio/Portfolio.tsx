import { ProjectCard } from '@/components/portfolio/ProjectCard'
import { Section } from '@/components/ui/Section'
import { projects } from '@/data/projects'
import { sections } from '@/data/sections'

/**
 * Section 02: projects. Vertical list on mobile, horizontal track on desktop.
 * The track scrolls natively for now; Sprint 3 pins `[data-portfolio-pin]`
 * and moves `[data-portfolio-track]` with the scroll.
 */
export function Portfolio() {
  return (
    <Section section={sections.portfolio} className="overflow-x-clip">
      <div data-portfolio-pin>
        <ul
          data-portfolio-track
          className="grid gap-6 sm:grid-cols-2 lg:flex lg:snap-x lg:snap-mandatory lg:gap-8 lg:overflow-x-auto lg:pb-6"
        >
          {projects.map((project) => (
            <li key={project.slug} data-reveal className="lg:w-[34rem] lg:shrink-0 lg:snap-start">
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
