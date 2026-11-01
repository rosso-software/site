import { seo, type PageSeo } from '@/data/seo'
import { site } from '@/data/site'

/**
 * Builds the search/social metadata of each page at build time (ADR-022):
 * head tags, JSON-LD, sitemap and robots. Every absolute URL comes from
 * `site.url`, so the canonical domain lives in one place.
 */

/** Absolute URL on the canonical domain, e.g. `/privacidade` → `https://rossosoftware.com/privacidade`. */
export function absoluteUrl(path: string): string {
  return new URL(path, site.url).href
}

/** Escapes a value for a double-quoted HTML attribute or text node. */
export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

const meta = (attribute: 'name' | 'property', key: string, content: string | number) =>
  `<meta ${attribute}="${key}" content="${escapeHtml(String(content))}" />`

/** `<title>`, description, canonical, Open Graph and Twitter Card tags of a page. */
export function renderHeadTags(page: PageSeo): string[] {
  const url = absoluteUrl(page.path)
  const image = seo.shareImage
  return [
    `<title>${escapeHtml(page.title)}</title>`,
    meta('name', 'description', page.description),
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    meta('property', 'og:type', page.ogType),
    meta('property', 'og:site_name', site.name),
    meta('property', 'og:locale', seo.locale),
    meta('property', 'og:url', url),
    meta('property', 'og:title', page.title),
    meta('property', 'og:description', page.description),
    meta('property', 'og:image', absoluteUrl(image.path)),
    meta('property', 'og:image:width', image.width),
    meta('property', 'og:image:height', image.height),
    meta('property', 'og:image:alt', image.alt),
    // Twitter/X reads title, description and image from the og:* tags.
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:image:alt', image.alt),
  ]
}

/**
 * Organization + WebSite graph for the home page. `Organization`, not
 * `ProfessionalService`/`LocalBusiness`: those expect a street address, which
 * the company does not publish. Only real data: no address, phone or ratings.
 */
export function organizationJsonLd(): Record<string, unknown> {
  const organizationId = absoluteUrl('/#organization')
  const organization: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': organizationId,
    name: site.name,
    url: absoluteUrl('/'),
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl(seo.logo.path),
      width: seo.logo.width,
      height: seo.logo.height,
    },
    email: site.email,
    areaServed: { '@type': 'Country', name: 'Brasil' },
  }
  if (seo.sameAs.length > 0) organization.sameAs = [...seo.sameAs]

  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      {
        '@type': 'WebSite',
        '@id': absoluteUrl('/#website'),
        name: site.name,
        url: absoluteUrl('/'),
        inLanguage: 'pt-BR',
        publisher: { '@id': organizationId },
      },
    ],
  }
}

/**
 * JSON-LD `<script>` block. `<` is escaped so no value can close the element.
 * It is a data block, not executed, so the CSP does not apply to it (ADR-022).
 */
export function renderJsonLd(data: Record<string, unknown>): string {
  const json = JSON.stringify(data).replaceAll('<', '\\u003c')
  return `<script type="application/ld+json">${json}</script>`
}

/** sitemap.xml with the canonical URL of each page. No `lastmod`: there is no reliable date. */
export function renderSitemap(pages: readonly PageSeo[]): string {
  const urls = pages.map((page) => `  <url><loc>${escapeHtml(absoluteUrl(page.path))}</loc></url>`)
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n')
}

/**
 * robots.txt, the same on every host. It allows crawling everywhere on
 * purpose: test hosts are kept out of the index by `X-Robots-Tag: noindex`,
 * which crawlers only see if they may fetch the page (ADR-022).
 */
export function renderRobots(): string {
  return ['User-agent: *', 'Allow: /', '', `Sitemap: ${absoluteUrl('/sitemap.xml')}`, ''].join('\n')
}
