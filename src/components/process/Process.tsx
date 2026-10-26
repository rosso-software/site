import { Section } from '@/components/ui/Section'
import { processSteps } from '@/data/process'
import { sections } from '@/data/sections'

/**
 * Section 03: the four-step timeline. The vertical line is its own element
 * (`[data-timeline-line]`, top origin) so Sprint 3 can draw it with `scaleY`.
 */
export function Process() {
  return (
    <Section section={sections.process}>
      <div className="relative max-w-3xl">
        <div aria-hidden="true" className="absolute top-2 bottom-2 left-[1.1875rem] w-px bg-border">
          <div data-timeline-line className="h-full w-full origin-top bg-brand" />
        </div>

        <ol className="space-y-12">
          {processSteps.map((step, index) => (
            <li key={step.title} data-reveal className="relative flex gap-6 sm:gap-8">
              <span
                aria-hidden="true"
                className="relative flex size-10 shrink-0 items-center justify-center rounded-full border border-brand bg-bg font-display text-sm text-brand-light"
              >
                {index + 1}
              </span>
              <div className="space-y-2 pt-1.5">
                <h3 className="font-display text-xl font-medium tracking-display sm:text-2xl">
                  {step.title}
                </h3>
                <p className="text-pretty text-muted">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
