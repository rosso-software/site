/**
 * Post-build prerender (ADR-004, plan B).
 *
 * `vite build` emits one HTML file per page in dist/client with an empty
 * `#root`. This script builds `src/prerender.tsx` for Node, renders each page
 * with `renderToString` and injects the markup (plus font preloads) into those
 * files. The client then hydrates instead of rendering from scratch.
 *
 * Runs with Node's built-in TypeScript type stripping (Node 24+).
 */
import { access, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import react from '@vitejs/plugin-react'
import { build } from 'vite'

import { projectImagetools } from '../imagetools.config.ts'

type PrerenderModule = {
  pages: { file: string; render: () => string }[]
  fontPreloads: string[]
}

const root = fileURLToPath(new URL('..', import.meta.url))
const clientDir = path.join(root, 'dist/client')
const ssrOutDir = path.join(root, 'node_modules/.tmp/prerender')
const EMPTY_ROOT = '<div id="root"></div>'
/** Root-relative URLs of emitted assets (fonts, images) in rendered markup. */
const ASSET_URL = /\/assets\/[^"'\s,)]+/g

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
const { pages, fontPreloads } = (await import(entry)) as PrerenderModule

// A preload pointing to a missing file would waste a request on every visit.
await assertAssetsExist(fontPreloads, 'font preload')

const preloadTags = fontPreloads
  .map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin>`)
  .join('\n    ')

for (const page of pages) {
  const file = path.join(clientDir, page.file)
  const html = await readFile(file, 'utf8')
  if (!html.includes(EMPTY_ROOT)) {
    throw new Error(`${page.file}: expected an empty ${EMPTY_ROOT} to prerender into`)
  }

  const markup = page.render()
  await assertAssetsExist(markup.match(ASSET_URL) ?? [], page.file)

  // Function replacers: rendered markup may contain `$` sequences.
  const output = html
    .replace(EMPTY_ROOT, () => `<div id="root">${markup}</div>`)
    .replace('</head>', () => `  ${preloadTags}\n  </head>`)

  await writeFile(file, output)
  console.log(`prerender: ${page.file}`)
}

await rm(ssrOutDir, { recursive: true, force: true })
