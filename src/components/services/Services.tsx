import { ServiceItem } from '@/components/services/ServiceItem'
import { Section } from '@/components/ui/Section'
import { sections } from '@/data/sections'
import { services } from '@/data/services'

/** Section 01: the three services, as editorial rows rather than a row of identical cards. */
export function Services() {
  return (
    <Section section={sections.services} spacing="loose">
      <ul className="divide-y divide-border border-y border-border">
        {services.map((service, index) => (
          <li key={service.id} data-reveal>
            <ServiceItem service={service} index={index + 1} />
          </li>
        ))}
      </ul>
    </Section>
  )
}
