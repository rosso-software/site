/**
 * Post-build prerender (ADR-004, plan B) and SEO files (ADR-022).
 *
 * `vite build` emits one HTML file per page in dist/client with an empty
 * `#root`. This script builds `src/prerender.tsx` for Node, renders each page
 * with `renderToString` and injects the markup, the font preloads and the SEO
 * head (title, description, canonical, Open Graph, JSON-LD) into those files.
 * The client then hydrates instead of rendering from scratch. It also writes
 * sitemap.xml and robots.txt from the same data, so every absolute URL comes
 * from `site.url`.
 *
 * Runs with Node's built-in TypeScript type stripping (Node 24+).
 */
import { access, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import react from '@vitejs/plugin-react'
import { build } from 'vite'

import { projectImagetools } from '../imagetools.config.ts'

/** Page SEO data, opaque here: only handed back to the helpers below. */
type PageSeo = { readonly path: string }

type PublicImage = { path: string; width: number; height: number }

/** Exports of src/prerender.tsx (typed by hand: the app is outside this tsconfig). */
type PrerenderModule = {
  pages: {
    file: string
    seo: PageSeo
    render: () => string
    fontPreloads: string[]
    structuredData: boolean
  }[]
  seo: {
    logo: PublicImage
    shareImage: PublicImage
  }
  renderHeadTags: (page: PageSeo) => string[]
  organizationJsonLd: () => Record<string, unknown>
  renderJsonLd: (data: Record<string, unknown>) => string
  renderSitemap: (pages: PageSeo[]) => string
  renderRobots: () => string
}

const root = fileURLToPath(new URL('..', import.meta.url))
const clientDir = path.join(root, 'dist/client')
const ssrOutDir = path.join(root, 'node_modules/.tmp/prerender')
const EMPTY_ROOT = '<div id="root"></div>'
/** Dev-only fallback title in the HTML entries, replaced by the full SEO head. */
const TITLE = /<title>[^<]*<\/title>/
/** Root-relative URLs of emitted assets (fonts, images) in rendered markup. */
const ASSET_URL = /\/assets\/[^"'\s,)]+/g
const exists = (file: string) =>
  access(file).then(
    () => true,
    () => false,
  )

/**
 * Fails the build unless a public/ image the metadata points to (share image,
 * JSON-LD logo) exists as a PNG with the declared size: a wrong Figma export
 * would otherwise only show up in a social preview or in Search Console.
 */
async function assertPublicPng(image: PublicImage): Promise<void> {
  const png = await readFile(path.join(clientDir, image.path)).catch(() => {
    throw new Error(`public${image.path} not found`)
  })
  const size = pngSize(png)
  if (size?.width !== image.width || size.height !== image.height) {
    throw new Error(`public${image.path} must be a ${image.width}×${image.height} PNG`)
  }
}

/** Width and height from a PNG header (IHDR), or undefined when it is not a PNG. */
function pngSize(png: Buffer): { width: number; height: number } | undefined {
  const signature = '89504e470d0a1a0a'
  if (png.subarray(0, 8).toString('hex') !== signature) return undefined
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) }
}

/**
 * Fails the build if a URL points to a file the client build did not emit
 * (e.g. the SSR and client builds hashing an asset differently).
 */
async function assertAssetsExist(urls: Iterable<string>, source: string): Promise<void> {
  for (const url of new Set(urls)) {
    await access(path.join(clientDir, url)).catch(() => {
      throw new Error(`${source}: ${url} not found in the client build`)
    })
  }
}

// Standalone config on purpose: the Cloudflare plugin from vite.config.ts
// would also build the Worker. Alias, env prefix and image options mirror
// vite.config.ts.
await build({
  root,
  configFile: false,
  logLevel: 'warn',
  envPrefix: ['VITE_', 'PUBLIC_'],
  plugins: [react(), projectImagetools()],
  resolve: { alias: { '@': path.join(root, 'src') } },
  // Bundle dependencies too, so Node never has to resolve them on its own.
  ssr: { noExternal: true },
  build: {
    ssr: 'src/prerender.tsx',
    outDir: ssrOutDir,
    emptyOutDir: true,
    copyPublicDir: false,
  },
})

const entry = pathToFileURL(path.join(ssrOutDir, 'prerender.js')).href
const prerender = (await import(entry)) as PrerenderModule
const { pages, seo } = prerender

// dist/client already holds the copy of public/.
await assertPublicPng(seo.shareImage)
await assertPublicPng(seo.logo)

for (const page of pages) {
  const file = path.join(clientDir, page.file)
  const html = await readFile(file, 'utf8')
  if (!html.includes(EMPTY_ROOT)) {
    throw new Error(`${page.file}: expected an empty ${EMPTY_ROOT} to prerender into`)
  }
  if (!TITLE.test(html)) throw new Error(`${page.file}: expected a <title> to replace`)

  // A preload pointing to a missing file would waste a request on every visit.
  await assertAssetsExist(page.fontPreloads, `${page.file} font preload`)

  const markup = page.render()
  await assertAssetsExist(markup.match(ASSET_URL) ?? [], page.file)

  const head = prerender.renderHeadTags(page.seo)
  if (page.structuredData) {
    head.push(prerender.renderJsonLd(prerender.organizationJsonLd()))
  }
  const preloads = page.fontPreloads.map(
    (href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin>`,
  )

  // Function replacers: rendered markup may contain `$` sequences.
  const output = html
    .replace(TITLE, () => head.join('\n    '))
    .replace(EMPTY_ROOT, () => `<div id="root">${markup}</div>`)
    .replace('</head>', () => `  ${preloads.join('\n    ')}\n  </head>`)

  await writeFile(file, output)
  console.log(`prerender: ${page.file}`)
}

// Generated here, never kept in public/: a static copy would drift from site.url.
const generated = {
  'sitemap.xml': prerender.renderSitemap(pages.map((page) => page.seo)),
  'robots.txt': prerender.renderRobots(),
}
for (const [name, content] of Object.entries(generated)) {
  const file = path.join(clientDir, name)
  if (await exists(file)) {
    throw new Error(`public/${name} exists: it is generated by scripts/prerender.ts, remove it`)
  }
  await writeFile(file, content)
  console.log(`prerender: ${name}`)
}

await rm(ssrOutDir, { recursive: true, force: true })
