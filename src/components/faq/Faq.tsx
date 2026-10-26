import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Section } from '@/components/ui/Section'
import { faq } from '@/data/faq'
import { sections } from '@/data/sections'

/** Section 05: frequently asked questions in an accessible accordion. */
export function Faq() {
  return (
    <Section section={sections.faq}>
      <Accordion type="single" collapsible className="max-w-4xl border-t border-border">
        {faq.map((item, index) => (
          <AccordionItem key={item.question} data-reveal value={`pergunta-${index + 1}`}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Section>
  )
}
