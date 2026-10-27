/** A piece of a headline line; `emphasis` renders it in carmine italic. */
export type HeadlineSegment = {
  text: string
  emphasis?: boolean
}

/** Hero copy (brief §4, headline chosen in planning). */
export type HeroData = {
  /** Small uppercase line above the headline (uppercased by CSS). */
  eyebrow: string
  /**
   * Headline split into the lines it breaks on at desktop widths (`lg`).
   * Smaller screens wrap it naturally. Read in order, it is the full sentence.
   */
  titleLines: HeadlineSegment[][]
  subtitle: string
  primaryCta: string
  secondaryCta: string
  /** Text of the "scroll to explore" indicator at the bottom of the hero. */
  scrollHint: string
}

export const hero: HeroData = {
  eyebrow: 'Rosso Software — sites, sistemas & automações',
  titleLines: [
    [{ text: 'Do primeiro clique' }],
    [{ text: 'ao ' }, { text: 'pedido fechado', emphasis: true }, { text: ':' }],
    [{ text: 'sites e sistemas' }],
    [{ text: 'feitos para vender.' }],
  ],
  subtitle:
    'Landing pages com animação, sistemas sob medida e suporte contínuo, do briefing à manutenção.',
  primaryCta: 'Chamar no WhatsApp',
  secondaryCta: 'Ver portfólio',
  scrollHint: 'Role para explorar',
}
