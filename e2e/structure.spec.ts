import { expect, PAGES, test } from './fixtures'

test.use({ reducedMotion: 'reduce' })

for (const { name, path } of PAGES) {
  test(`${name}: one h1, no skipped heading levels, landmarks`, async ({ page }) => {
    await page.goto(path)
    const levels = await page
      .locator('h1, h2, h3, h4, h5, h6')
      .evaluateAll((headings) => headings.map((heading) => Number(heading.tagName[1])))
    expect(levels.filter((level) => level === 1)).toHaveLength(1)
    expect(levels[0]).toBe(1)
    levels.slice(1).forEach((level, i) => expect(level - (levels[i] ?? 1)).toBeLessThanOrEqual(1))

    await expect(page.locator('main')).toHaveCount(1)
    if (name !== '404') {
      await expect(page.locator('header').first()).toBeAttached()
      await expect(page.locator('nav').first()).toBeAttached()
      await expect(page.locator('footer')).toHaveCount(1)
    }
  })
}

test('home: SEO head and JSON-LD', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://rossosoftware.com/',
  )
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    'https://rossosoftware.com/og-image.png',
  )
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    'content',
    'summary_large_image',
  )
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#000000')
  const jsonLd = await page.locator('script[type="application/ld+json"]').textContent()
  const graph = (JSON.parse(jsonLd ?? '{}') as { '@graph': { '@type': string }[] })['@graph']
  expect(graph.map((node) => node['@type'])).toEqual(['Organization', 'WebSite'])
})

test('privacy: canonical of its own', async ({ page }) => {
  await page.goto('/privacidade')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://rossosoftware.com/privacidade',
  )
})

// Reviewed text (ADR-025): no review markers left and every {placeholder} rendered.
test('privacy: final text, links rendered', async ({ page }) => {
  await page.goto('/privacidade')
  const text = (await page.locator('main').textContent()) ?? ''
  expect(text).not.toMatch(/a revisar|em revisão/i)
  expect(text).not.toMatch(/\{\w+\}/)
  await expect(page.locator('main time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/)
  await expect(
    page.locator('main a[href="https://www.cloudflare.com/turnstile-privacy-policy/"]'),
  ).toHaveCount(1)
  await expect(page.locator('main a[href="mailto:contato@rossosoftware.com"]')).toHaveCount(2)
})

// Every icon the pages and the manifest declare is served as a PNG (sizes and
// opacity are checked by the build, scripts/prerender.ts).
test('icons and manifest are served', async ({ page, request }) => {
  const hrefs = new Set<string>()
  for (const { path } of PAGES) {
    await page.goto(path)
    for (const href of await page
      .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))) {
      hrefs.add(href)
    }
  }
  const manifest = await request.get('/site.webmanifest')
  expect(manifest.status()).toBe(200)
  const { icons } = (await manifest.json()) as { icons: { src: string; purpose: string }[] }
  expect(icons.map((icon) => icon.purpose).sort()).toEqual(['any', 'maskable'])
  for (const icon of icons) hrefs.add(icon.src)

  expect([...hrefs].sort()).toEqual(['/apple-touch-icon.png', '/favicon-32.png', '/icon-512.png'])
  for (const href of hrefs) {
    const response = await request.get(href)
    expect(response.status(), href).toBe(200)
    expect(response.headers()['content-type'], href).toBe('image/png')
  }
})

test('sitemap.xml and robots.txt are served', async ({ request }) => {
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.status()).toBe(200)
  expect(await sitemap.text()).toContain('<loc>https://rossosoftware.com/privacidade</loc>')
  const robots = await request.get('/robots.txt')
  expect(robots.status()).toBe(200)
  expect(await robots.text()).toContain('Sitemap: https://rossosoftware.com/sitemap.xml')
})

test('404: real status and noindex', async ({ page }) => {
  const response = await page.goto('/nao-existe')
  expect(response?.status()).toBe(404)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
})

// WCAG 1.4.10 (320 CSS px) and a 200% zoom of a 1440×900 window.
for (const viewport of [
  { width: 320, height: 640 },
  { width: 720, height: 450 },
]) {
  test(`no horizontal scroll at ${viewport.width}px`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'one run is enough')
    await page.setViewportSize(viewport)
    for (const { path } of PAGES) {
      await page.goto(path)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, path).toBeLessThanOrEqual(0)
    }
  })
}
