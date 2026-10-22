import { sections } from '@/data/sections'

/** Navigation entry that points to a section of the home page. */
export type NavItem = {
  label: string
  /** `id` of the target section on the home page (without `#`). */
  sectionId: string
}

/** Social profile URLs. Profiles without a URL are not rendered. */
export type SocialLinks = {
  instagram?: string
  linkedin?: string
  github?: string
}

export type SocialNetwork = keyof SocialLinks

/** Display names for each social network, in footer order. */
export const SOCIAL_LABELS: Readonly<Record<SocialNetwork, string>> = {
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  github: 'GitHub',
}

/** Global site data: identity, contact and navigation. */
export type SiteData = {
  name: string
  url: string
  email: string
  /** Short sentence shown in the footer. */
  tagline: string
  social: SocialLinks
  nav: readonly NavItem[]
  /** Default pre-filled WhatsApp message for generic CTAs. */
  whatsappMessage: string
  /** Copyright holder and year shown in the footer. */
  copyright: string
}

export const site: SiteData = {
  name: 'Rosso Software',
  url: 'https://rossosoftware.com',
  email: 'contato@rossosoftware.com',
  tagline: 'Sites, sistemas e automações sob medida, do briefing à manutenção.',
  social: {
    // Accounts not created yet: fill in the URLs to show the links in the footer.
    instagram: undefined,
    linkedin: undefined,
    github: undefined,
  },
  // Anchors come from sections.ts, so renaming a section id never breaks the menu.
  nav: [sections.services, sections.portfolio, sections.pricing, sections.contact].map(
    ({ label, id }) => ({ label, sectionId: id }),
  ),
  whatsappMessage: 'Olá! Vim pelo site da Rosso Software e quero começar um projeto.',
  copyright: '© 2026 Rosso Software',
}
