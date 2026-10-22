/** Heading data shared by every numbered section of the home page. */
export type SectionMeta = {
  /** Anchor id (pt-BR), also used by the header navigation. */
  id: string
  /** Two-digit section number shown before the label ("01"). */
  number: string
  /** Short label next to the number ("Serviços"). */
  label: string
  /** Section title (`h2`). */
  title: string
  /** Optional supporting paragraph below the title. */
  intro?: string
}

/** `id` of a section's `h2`, referenced by the section's `aria-labelledby`. */
export const sectionHeadingId = (sectionId: string) => `${sectionId}-titulo`

export type SectionKey = 'services' | 'portfolio' | 'process' | 'pricing' | 'faq' | 'contact'

/**
 * Numbered sections in page order. Numbering and anchors live here so that
 * reordering or adding a section is a one-file change.
 */
export const sections: Readonly<Record<SectionKey, SectionMeta>> = {
  services: {
    id: 'servicos',
    number: '01',
    label: 'Serviços',
    title: 'Do site ao sistema, feito sob medida.',
    intro:
      'Três frentes para colocar a sua empresa na internet e fazer ela trabalhar por você: páginas que convertem, sistemas que organizam e automações que poupam tempo.',
  },
  portfolio: {
    id: 'portfolio',
    number: '02',
    label: 'Portfólio',
    title: 'Do layout ao código, cada detalhe pensado.',
    intro:
      'Projetos reais e conceitos demonstrativos. Os conceitos estão sempre sinalizados como tal.',
  },
  process: {
    id: 'como-funciona',
    number: '03',
    label: 'Como funciona',
    title: 'Do briefing à entrega, sem surpresa.',
    intro: 'Quatro etapas claras, com você acompanhando e aprovando cada uma.',
  },
  pricing: {
    id: 'precos',
    number: '04',
    label: 'Preços',
    title: 'Preços claros, sem letra miúda.',
    intro:
      'Valores de partida para cada tipo de projeto. O orçamento final depende do escopo e é combinado antes de começar.',
  },
  faq: {
    id: 'faq',
    number: '05',
    label: 'Perguntas frequentes',
    title: 'Dúvidas comuns, respostas diretas.',
  },
  contact: {
    id: 'contato',
    number: '06',
    label: 'Contato',
    title: 'Tem um projeto em mente? Bora conversar.',
  },
}
