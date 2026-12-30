import type { Picture } from 'vite-imagetools'

import academia from '@/assets/projects/academia.png?project'
import doceria from '@/assets/projects/doceria.png?project'
import fincontrol from '@/assets/projects/fincontrol.png?project'
import mpKicks from '@/assets/projects/mp-kicks.png?project'

/** A portfolio entry (section 02). */
export type Project = {
  slug: string
  name: string
  category: string
  description: string
  /**
   * Technologies used. Not shown on the home cards (Sprint 5); kept for the
   * future case pages (ADR-021).
   */
  stack: string[]
  /** 16:10 screenshot imported with `?project` (AVIF/WebP variants). */
  image: Picture
  imageAlt: string
  /** Address of the real project (the future case page's "Ver projeto" button). */
  url?: string
  /**
   * Where the card leads when clicked. Optional: without it the card uses
   * `url`; with neither, the card is not clickable. Room for the future case
   * pages (`/cases/<slug>`, ADR-021) without losing the project's own address.
   */
  href?: string
  /** Demonstration project: always labeled "Projeto conceito", never presented as a client. */
  isConcept: boolean
}

export const projects: Project[] = [
  {
    slug: 'mp-kicks',
    name: 'M&P Kicks',
    category: 'E-commerce de tênis',
    description:
      'Loja virtual com catálogo, carrinho e checkout, pensada para vender bem no celular.',
    stack: ['React', 'Node.js', 'PostgreSQL'],
    image: mpKicks,
    imageAlt: 'Tela da loja virtual M&P Kicks',
    isConcept: false,
  },
  {
    slug: 'fincontrol',
    name: 'FinControl',
    category: 'Sistema de controle financeiro',
    description:
      'Controle de receitas, despesas e relatórios, com login e dados guardados com segurança.',
    stack: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Prisma'],
    image: fincontrol,
    imageAlt: 'Painel do sistema FinControl',
    url: 'https://fincontrol.rossosoftware.com',
    isConcept: false,
  },
  {
    slug: 'academia',
    name: 'Academia',
    category: 'Landing page',
    description:
      'Landing page demonstrativa para academia, com planos, horários e agendamento de aula experimental.',
    stack: ['React', 'Tailwind CSS', 'GSAP'],
    image: academia,
    imageAlt: 'Landing page conceito de uma academia',
    isConcept: true,
  },
  {
    slug: 'doceria',
    name: 'Doceria',
    category: 'Landing page',
    description:
      'Landing page demonstrativa para doceria, com cardápio, encomendas e pedido direto pelo WhatsApp.',
    stack: ['React', 'Tailwind CSS', 'GSAP'],
    image: doceria,
    imageAlt: 'Landing page conceito de uma doceria',
    isConcept: true,
  },
]
