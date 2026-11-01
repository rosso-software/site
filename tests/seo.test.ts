import { describe, expect, it } from 'vitest'

import { seo } from '@/data/seo'
import { site } from '@/data/site'
import {
  absoluteUrl,
  organizationJsonLd,
  renderHeadTags,
  renderJsonLd,
  renderRobots,
  renderSitemap,
} from '@/lib/seo'
import { isIndexableHost } from '../worker/securityHeaders'

const pages = [seo.pages.home, seo.pages.privacy]

describe('absoluteUrl', () => {
  it('builds every URL from site.url', () => {
    expect(site.url).toBe('https://rossosoftware.com')
    expect(absoluteUrl('/')).toBe('https://rossosoftware.com/')
    expect(absoluteUrl('/privacidade')).toBe('https://rossosoftware.com/privacidade')
  })
})

describe('renderHeadTags', () => {
  it.each(pages)('$path: canonical, Open Graph and Twitter Card', (page) => {
    const head = renderHeadTags(page).join('\n')
    const url = absoluteUrl(page.path)
    expect(head).toContain(`<link rel="canonical" href="${url}" />`)
    expect(head).toContain(`<meta property="og:url" content="${url}" />`)
    expect(head).toContain('<meta property="og:locale" content="pt_BR" />')
    expect(head).toContain(
      '<meta property="og:image" content="https://rossosoftware.com/og-image.png" />',
    )
    expect(head).toContain('<meta property="og:image:width" content="1200" />')
    expect(head).toContain('<meta property="og:image:height" content="630" />')
    expect(head).toContain('<meta name="twitter:card" content="summary_large_image" />')
    expect(head).toContain(`<title>${page.title}</title>`)
  })

  it('escapes values placed in attributes', () => {
    const head = renderHeadTags({ ...seo.pages.home, description: 'a "b" <c> & d' })
    expect(head).toContain(
      '<meta name="description" content="a &quot;b&quot; &lt;c&gt; &amp; d" />',
    )
  })
})

describe('organizationJsonLd', () => {
  it('has only real data: no address, phone or ratings', () => {
    const json = JSON.stringify(organizationJsonLd())
    expect(json).toContain('"@type":"Organization"')
    expect(json).toContain('"email":"contato@rossosoftware.com"')
    expect(json).toContain('"areaServed":{"@type":"Country","name":"Brasil"}')
    for (const field of ['address', 'telephone', 'aggregateRating', 'review']) {
      expect(json).not.toContain(`"${field}"`)
    }
  })

  it('points the logo to the light version and omits sameAs while it is empty', () => {
    const json = JSON.stringify(organizationJsonLd())
    expect(json).toContain('"url":"https://rossosoftware.com/logo-light.png"')
    expect(json).not.toContain('"sameAs"')
  })
})

describe('renderJsonLd', () => {
  it('never lets a value close the script element', () => {
    const script = renderJsonLd({ name: '</script><script>alert(1)</script>' })
    expect(script.match(/<\/script>/g)).toHaveLength(1)
    expect(JSON.parse(script.slice(script.indexOf('>') + 1, -'</script>'.length))).toEqual({
      name: '</script><script>alert(1)</script>',
    })
  })
})

describe('sitemap and robots', () => {
  it('lists the canonical URL of each page', () => {
    const sitemap = renderSitemap(pages)
    expect(sitemap).toContain('<loc>https://rossosoftware.com/</loc>')
    expect(sitemap).toContain('<loc>https://rossosoftware.com/privacidade</loc>')
    expect(sitemap).not.toContain('workers.dev')
  })

  it('allows crawling and points to the sitemap', () => {
    const robots = renderRobots()
    expect(robots).toContain('Allow: /')
    expect(robots).not.toContain('Disallow')
    expect(robots).toContain('Sitemap: https://rossosoftware.com/sitemap.xml')
  })
})

describe('isIndexableHost', () => {
  it('indexes only the production domain', () => {
    expect(isIndexableHost('rossosoftware.com')).toBe(true)
    for (const host of [
      'www.rossosoftware.com',
      'rosso-site.rosso-software.workers.dev',
      'abc123-rosso-site.rosso-software.workers.dev',
      'localhost',
    ]) {
      expect(isIndexableHost(host)).toBe(false)
    }
  })
})
