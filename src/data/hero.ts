/** Hero copy (brief §4, headline chosen in planning). */
export type HeroData = {
  title: string
  subtitle: string
  primaryCta: string
  secondaryCta: string
  /** Text of the "scroll to explore" indicator at the bottom of the hero. */
  scrollHint: string
}

export const hero: HeroData = {
  title: 'Do primeiro clique ao pedido fechado: sites e sistemas feitos para vender.',
  subtitle:
    'Landing pages com animação, sistemas sob medida e suporte contínuo, do briefing à manutenção.',
  primaryCta: 'Chamar no WhatsApp',
  secondaryCta: 'Ver portfólio',
  scrollHint: 'Role para explorar',
}
