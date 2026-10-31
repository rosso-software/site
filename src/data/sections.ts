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
    title: 'O que a Rosso faz pela sua empresa.',
    intro:
      'Páginas que convertem visitantes em contatos e sistemas que organizam o dia a dia da sua empresa.',
  },
  portfolio: {
    id: 'portfolio',
    number: '02',
    label: 'Portfólio',
    title: 'Trabalhos recentes, reais e conceituais.',
    intro:
      'Projetos reais e conceitos demonstrativos. Os conceitos estão sempre sinalizados como tal.',
  },
  process: {
    id: 'como-funciona',
    number: '03',
    label: 'Como funciona',
    title: 'Você aprova cada passo antes do próximo.',
    intro: 'São quatro etapas, com prazo e valor combinados antes de começar.',
  },
  pricing: {
    id: 'precos',
    number: '04',
    label: 'Preços',
    title: 'Quanto custa cada projeto.',
    intro:
      'Valores de partida para cada tipo de projeto. O orçamento final depende do escopo e é combinado antes de começar.',
  },
  faq: {
    id: 'faq',
    number: '05',
    label: 'Perguntas frequentes',
    title: 'Antes de chamar, veja se a resposta está aqui.',
  },
  contact: {
    id: 'contato',
    number: '06',
    label: 'Contato',
    title: 'Tem um projeto em mente? Bora conversar.',
  },
}
