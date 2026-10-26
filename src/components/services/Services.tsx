import { ServiceCard } from '@/components/services/ServiceCard'
import { Section } from '@/components/ui/Section'
import { sections } from '@/data/sections'
import { services } from '@/data/services'

/** Section 01: the three services. */
export function Services() {
  return (
    <Section section={sections.services}>
      <ul className="grid gap-5 md:grid-cols-3">
        {services.map((service, index) => (
          <li key={service.id} data-reveal>
            <ServiceCard service={service} index={index + 1} />
          </li>
        ))}
      </ul>
    </Section>
  )
}
