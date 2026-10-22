/** An amount in whole reais with optional wording around it. */
export type Price = {
  amount: number
  /** Shown before the value: "a partir de R$ 600". */
  from?: boolean
  /** Shown after the value: "R$ 300 de implantação", "R$ 400 por fluxo". */
  suffix?: string
}

/** A pricing card (section 04). */
export type PricingPlan = {
  id: string
  /** Plan name, also used in the WhatsApp message. */
  name: string
  /** Short qualifier under the name, e.g. "agendamento / financeiro". */
  scope?: string
  /** One-time price (setup or project). */
  price: Price
  /** Monthly fee, or a note when there is none (e.g. "manutenção opcional"). */
  monthly: Price | { note: string }
  features: string[]
  /** Highlighted card (carmine border); pair it with `badge` so color is not the only cue. */
  featured?: boolean
  badge?: string
  /** Overrides the default button label ("Quero esse"). */
  ctaLabel?: string
  /** Overrides the default WhatsApp message (`buildPlanMessage`). */
  ctaMessage?: string
}

/** Default call to action of a pricing card. */
export const DEFAULT_PLAN_CTA = 'Quero esse'

/** Notice shown above the cards. */
export const pricingNotice = 'Preços de lançamento: válidos para os primeiros clientes.'

export const pricingPlans: PricingPlan[] = [
  {
    id: 'landing-page',
    name: 'Landing Page',
    price: { amount: 600, from: true },
    monthly: { amount: 59, from: true },
    features: [
      'Página única com animações de scroll',
      'Responsiva: celular, tablet e computador',
      'Botão de WhatsApp e SEO básico',
      'Hospedagem e domínio configurados',
      'Ajustes mensais de texto e imagem',
    ],
    featured: true,
    badge: 'Mais procurado',
  },
  {
    id: 'sistema-padrao',
    name: 'Sistema Padrão',
    scope: 'agendamento / financeiro',
    price: { amount: 300, suffix: 'de implantação' },
    monthly: { amount: 149, from: true },
    features: [
      'Sistema pronto, adaptado à sua marca',
      'Painel administrativo',
      'Hospedagem e backups',
      'Suporte pelo WhatsApp',
    ],
    // The product is not ready yet: ask about availability instead of selling.
    // Remove both fields to go back to the default button.
    ctaLabel: 'Consultar disponibilidade',
    ctaMessage: 'Olá! Vim pelo site e quero saber sobre o Sistema Padrão (agendamento/financeiro).',
  },
  {
    id: 'sistema-sob-medida',
    name: 'Sistema Sob Medida',
    scope: 'e-commerce e afins',
    price: { amount: 3000, from: true },
    monthly: { note: 'Manutenção opcional' },
    features: [
      'Projeto personalizado do zero',
      'Painel de gestão',
      'Integração de pagamento',
      'Publicação e configuração do servidor',
    ],
  },
  {
    id: 'automacao',
    name: 'Automação',
    price: { amount: 400, from: true, suffix: 'por fluxo' },
    monthly: { amount: 99 },
    features: [
      'Automação de WhatsApp',
      'Integrações entre sistemas',
      'Fluxos com n8n',
      'Monitoramento e ajustes',
    ],
  },
]
