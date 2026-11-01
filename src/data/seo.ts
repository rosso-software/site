/** Search and social metadata of one page (ADR-022). */
export type PageSeo = {
  /** Path from the site root, without trailing slash (except the home page). */
  path: `/${string}`
  title: string
  description: string
  ogType: 'website' | 'article'
}

/** PNG in `public/`; the build fails unless it exists with these dimensions. */
export type PublicImage = {
  path: `/${string}`
  width: number
  height: number
}

/** Image shown when a page is shared (Open Graph / Twitter Card). */
export type ShareImage = PublicImage & { alt: string }

export type SeoData = {
  locale: string
  /**
   * Square logo for search results (JSON-LD). Google shows it on a white
   * background, so this is the light version, not the dark app icon.
   */
  logo: PublicImage
  shareImage: ShareImage
  /** Public profiles of the company (JSON-LD `sameAs`). Only real, existing profiles. */
  sameAs: readonly string[]
  pages: {
    home: PageSeo
    privacy: PageSeo
  }
}

export const seo: SeoData = {
  locale: 'pt_BR',
  logo: { path: '/logo-light.png', width: 512, height: 512 },
  shareImage: {
    path: '/og-image.png',
    width: 1200,
    height: 630,
    alt: 'Rosso Software: sites e sistemas sob medida',
  },
  // No profiles yet: add the URLs here (and in site.social) when they exist.
  sameAs: [],
  pages: {
    home: {
      path: '/',
      title: 'Rosso Software · Sites e sistemas',
      description:
        'Sites com animação e sistemas web sob medida, com preço claro e suporte contínuo. Fale com a Rosso Software pelo WhatsApp.',
      ogType: 'website',
    },
    privacy: {
      path: '/privacidade',
      title: 'Política de Privacidade · Rosso Software',
      description:
        'Como a Rosso Software trata os dados enviados pelo formulário de contato, conforme a LGPD.',
      ogType: 'website',
    },
  },
}
