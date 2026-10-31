/**
 * Worst-case data for the dev-only page `dev/worst-case.html` (break-ui,
 * Sprint 5). Same types as `src/data/*`, so they enter through the same
 * boundary as the real content. Never imported by the production entries.
 *
 * Values are plausible, not random: long names and categories an owner could
 * really write, a stack of nine tags, a missing URL, a six-digit price, a long
 * button label. Failures are spread across the first items, as real data is.
 */
import academia from '@/assets/projects/academia.png?project'
import doceria from '@/assets/projects/doceria.png?project'
import fincontrol from '@/assets/projects/fincontrol.png?project'
import mpKicks from '@/assets/projects/mp-kicks.png?project'
import type { PricingPlan } from '@/data/pricing'
import type { Project } from '@/data/projects'

export const worstProjects: Project[] = [
  {
    slug: 'clinica-sorriso',
    name: 'Clínica Odontológica Sorriso & Bem-Estar Integrado',
    category: 'Sistema de agendamento on-line com lembretes por WhatsApp e painel financeiro',
    description:
      'Agenda on-line para três unidades, com confirmação automática por WhatsApp, prontuário simplificado, controle de convênios e relatórios mensais de faturamento por profissional. Integrado ao sistema de pagamento e ao calendário de cada dentista.',
    stack: [
      'React',
      'TypeScript',
      'Node.js',
      'Express',
      'PostgreSQL',
      'Prisma',
      'Tailwind CSS',
      'Cloudflare Workers',
      'Resend',
    ],
    image: fincontrol,
    imageAlt: 'Painel do sistema da Clínica Odontológica Sorriso & Bem-Estar',
    url: 'https://agenda.clinicasorrisoebemestarintegrado.example.com.br/painel',
    isConcept: true,
  },
  {
    slug: 'jo',
    name: 'Jo',
    category: 'Loja',
    description: 'Loja.',
    stack: ['React'],
    image: mpKicks,
    imageAlt: 'Tela da loja Jo',
    isConcept: false,
  },
  {
    slug: 'doceria-da-vo',
    name: 'Doceria da Vó Antonieta 🍰',
    category: 'Landing page',
    description:
      'Cardápio completo com fotos, encomendas para festas com sinal via Pix e retirada agendada.',
    stack: ['React', 'Tailwind CSS', 'GSAP', 'Lenis'],
    image: doceria,
    imageAlt: 'Landing page conceito da Doceria da Vó Antonieta',
    isConcept: true,
  },
  {
    slug: 'academia',
    name: 'Academia Movimento Funcional',
    category: 'Landing page',
    description: 'Planos, grade de horários e aula experimental agendada pelo WhatsApp.',
    stack: ['React', 'Tailwind CSS', 'GSAP'],
    image: academia,
    imageAlt: 'Landing page conceito da Academia Movimento Funcional',
    url: 'https://example.com',
    isConcept: true,
  },
]

/** A single project: the pin must not exist (nothing to scroll). */
export const oneProject: Project[] = worstProjects.slice(1, 2)

/** Nine projects: two-digit counter and a long pinned travel. */
export const manyProjects: Project[] = Array.from({ length: 9 }, (_, index) => {
  const base = worstProjects[index % worstProjects.length]!
  return { ...base, slug: `${base.slug}-${index}` }
})

export const worstPlans: PricingPlan[] = [
  {
    id: 'landing-premium',
    name: 'Landing Page Premium com Blog Integrado',
    price: { amount: 1850, from: true },
    monthly: { amount: 129, from: true },
    features: [
      'Página única com animações de scroll e seções sob medida para cada serviço',
      'Responsiva: celular, tablet e computador',
      'Blog integrado com até 20 artigos por mês',
      'Botão de WhatsApp, formulário e SEO técnico completo',
      'Hospedagem, domínio e e-mail profissional configurados',
      'Ajustes mensais de texto e imagem',
      'Relatório mensal de acessos',
      'Suporte prioritário',
    ],
    featured: true,
    badge: 'Mais procurado pelos clientes',
  },
  {
    id: 'erp',
    name: 'Sistema Sob Medida',
    scope: 'e-commerce, marketplace, integração com ERP e emissão de nota fiscal',
    price: { amount: 125000, from: true },
    monthly: { note: 'Manutenção opcional, com valor combinado depois da entrega do projeto' },
    features: ['Projeto do zero'],
    ctaLabel: 'Consultar disponibilidade para o próximo trimestre',
  },
  {
    id: 'agendamento',
    name: 'Agenda',
    price: { amount: 300, suffix: 'de implantação, com até 3 unidades e 15 profissionais' },
    monthly: { amount: 149 },
    features: ['Agenda on-line', 'Lembretes automáticos', 'Painel administrativo'],
  },
]
