import type { ProjectType } from '@/lib/contact/schema'

/**
 * pt-BR labels of the project types, in select order. Also used by the Worker
 * in the e-mail subject, so this module must stay free of DOM APIs.
 */
export const PROJECT_TYPE_LABELS: Readonly<Record<ProjectType, string>> = {
  landing: 'Landing page',
  sistema: 'Sistema',
  automacao: 'Automação',
  outro: 'Outro',
}

/** Copy for the contact section (section 06). The title lives in `sections.ts`. */
export type ContactData = {
  intro: string
  whatsappTitle: string
  whatsappText: string
  whatsappCta: string
  /** Label before the e-mail address. */
  emailLabel: string
  /** Shown in place of the form until it ships (Sprint 4). */
  formPlaceholder: string
}

export const contact: ContactData = {
  intro:
    'Conte rapidinho o que você precisa. A resposta vem no mesmo dia útil, com os próximos passos.',
  whatsappTitle: 'Chame no WhatsApp',
  whatsappText: 'O caminho mais rápido: conversa direta, sem formulário.',
  whatsappCta: 'Chamar no WhatsApp',
  emailLabel: 'Prefere e-mail?',
  formPlaceholder: 'Formulário em breve. Enquanto isso, chame no WhatsApp ou mande um e-mail.',
}
