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

/** Label, placeholder and optional marker of one form field. */
export type FormFieldCopy = {
  label: string
  placeholder?: string
  /** Shown after the label, e.g. "(opcional)". */
  optional?: string
}

/** Copy for the contact form (lazy chunk) and its skeleton. */
export type ContactFormCopy = {
  /** First line of the form card; the skeleton shows the same line, so the swap is seamless. */
  intro: string
  /** Shown only without JavaScript (inside `<noscript>`). */
  noScript: string
  /** The form chunk failed to load (offline, deploy in progress). */
  loadFailed: string
  /** Build without `PUBLIC_TURNSTILE_SITE_KEY`: the form cannot be sent. */
  notConfigured: string
  fields: {
    name: FormFieldCopy
    email: FormFieldCopy
    whatsapp: FormFieldCopy
    projectType: FormFieldCopy
    message: FormFieldCopy
  }
  /** Label of the honeypot field (hidden from people). */
  honeypotLabel: string
  submit: string
  submitting: string
  /** Sentence next to the submit button, before the privacy policy link. */
  privacyNote: string
  privacyLink: string
  /** Submit before the Turnstile token arrived. */
  verificationPending: string
  /** The Turnstile script did not load. */
  verificationUnavailable: string
  invalid: string
  success: {
    title: string
    text: string
    again: string
  }
  errors: {
    /** Network failure or 5xx. */
    generic: string
    /** 429 from the rate limit. */
    rateLimited: string
    /** 403: Turnstile (or origin) rejected. */
    verification: string
  }
  /** Fallback button shown with any send error. */
  whatsappCta: string
}

/** Copy for the contact section (section 06). The title lives in `sections.ts`. */
export type ContactData = {
  intro: string
  whatsappTitle: string
  whatsappText: string
  whatsappCta: string
  /** Label before the e-mail address. */
  emailLabel: string
  form: ContactFormCopy
}

export const contact: ContactData = {
  intro:
    'Conte rapidinho o que você precisa. A resposta vem no mesmo dia útil, com os próximos passos.',
  whatsappTitle: 'Chame no WhatsApp',
  whatsappText: 'O caminho mais rápido: conversa direta, sem formulário.',
  whatsappCta: 'Chamar no WhatsApp',
  emailLabel: 'Prefere e-mail?',
  form: {
    intro: 'Prefere escrever? Conte aqui e a resposta chega no seu e-mail.',
    noScript:
      'O formulário precisa de JavaScript. Se preferir, chame no WhatsApp ou mande um e-mail.',
    loadFailed:
      'O formulário não carregou. Recarregue a página, chame no WhatsApp ou mande um e-mail.',
    notConfigured:
      'O formulário está temporariamente indisponível. Chame no WhatsApp ou mande um e-mail.',
    fields: {
      name: { label: 'Nome', placeholder: 'Como você se chama?' },
      email: { label: 'E-mail', placeholder: 'voce@empresa.com.br' },
      whatsapp: { label: 'WhatsApp', optional: '(opcional)', placeholder: '(11) 98765-4321' },
      projectType: { label: 'Tipo de projeto', placeholder: 'Selecione' },
      message: {
        label: 'Mensagem',
        placeholder: 'Conte um pouco sobre o projeto, o prazo e o que você espera.',
      },
    },
    honeypotLabel: 'Deixe este campo em branco',
    submit: 'Enviar mensagem',
    submitting: 'Enviando…',
    privacyNote: 'Seus dados servem só para responder o contato.',
    privacyLink: 'Política de Privacidade',
    verificationPending: 'Aguarde a verificação anti-spam terminar e envie de novo.',
    verificationUnavailable:
      'A verificação anti-spam não carregou. Recarregue a página ou chame no WhatsApp.',
    invalid: 'Revise os campos destacados.',
    success: {
      title: 'Mensagem enviada!',
      text: 'Obrigado pelo contato. A resposta chega no seu e-mail no mesmo dia útil.',
      again: 'Enviar outra mensagem',
    },
    errors: {
      generic: 'Não foi possível enviar agora. Tente de novo em instantes ou chame no WhatsApp.',
      rateLimited: 'Muitas tentativas em pouco tempo. Aguarde um minuto ou chame no WhatsApp.',
      verification:
        'Não foi possível confirmar a verificação anti-spam. Tente de novo ou chame no WhatsApp.',
    },
    whatsappCta: 'Falar no WhatsApp',
  },
}
