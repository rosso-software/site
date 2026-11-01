/**
 * Post-build: writes `dist/client/_headers` with the security headers of every
 * static asset response (ADR-019).
 *
 * The CSP allows inline code only by hash, never with 'unsafe-inline' for
 * scripts. The hashes are computed here, from the final HTML (after the
 * prerender), so editing the inline script in the <head> can never leave a
 * stale hash behind. `_headers` does not apply to Worker responses: the API
 * sets the same base headers in worker/http.ts.
 *
 * Build assets (`/assets/*`) get a one-year immutable cache: their names carry
 * a content hash, so a new version is always a new URL. HTML and public/ files
 * keep the platform default (revalidate on every visit).
 *
 * Runs with Node's built-in TypeScript type stripping (Node 24+).
 */
import { createHash } from 'node:crypto'
import { access, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  BASE_SECURITY_HEADERS,
  NOINDEX_HEADERS,
  WORKERS_DEV_DOMAIN,
} from '../worker/securityHeaders.ts'
import { boxedWarning } from './warn.ts'

const root = fileURLToPath(new URL('..', import.meta.url))
const clientDir = path.join(root, 'dist/client')
const assetsDir = path.join(clientDir, 'assets')
const headersFile = path.join(clientDir, '_headers')

/** Origin of the Turnstile script and iframe. */
const TURNSTILE = 'https://challenges.cloudflare.com'

/** Inline `<script>` without `src`. Data blocks (JSON-LD) are skipped: CSP does not apply to them. */
const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g
const DATA_BLOCK = /\btype=["']application\/(?:ld\+)?json["']/
const INLINE_STYLE = /<style[^>]*>([\s\S]*?)<\/style>/g
/** Comments are dropped first: a comment that mentions a tag would throw the matches off. */
const HTML_COMMENT = /<!--[\s\S]*?-->/g

const sha256 = (content: string) =>
  `'sha256-${createHash('sha256').update(content, 'utf8').digest('base64')}'`

async function collectHashes(): Promise<{ scripts: Set<string>; styles: Set<string> }> {
  const scripts = new Set<string>()
  const styles = new Set<string>()
  const pages = (await readdir(clientDir)).filter((file) => file.endsWith('.html'))

  for (const page of pages) {
    const html = (await readFile(path.join(clientDir, page), 'utf8')).replace(HTML_COMMENT, '')
    for (const [, attributes = '', content = ''] of html.matchAll(INLINE_SCRIPT)) {
      if (!DATA_BLOCK.test(attributes) && content.trim()) scripts.add(sha256(content))
    }
    for (const [, content = ''] of html.matchAll(INLINE_STYLE)) {
      if (content.trim()) styles.add(sha256(content))
    }
  }
  return { scripts, styles }
}

function contentSecurityPolicy({ scripts, styles }: { scripts: Set<string>; styles: Set<string> }) {
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': ["'self'", TURNSTILE, ...scripts],
    // <style> elements: only the bundled CSS and hashed inline blocks (the 404 page).
    'style-src': ["'self'", ...styles],
    // Exception (ADR-019): `style` attributes from the prerendered React markup
    // (hero grid positions) and the ones Turnstile sets on its container.
    // Inline styles cannot run code; scripts stay without 'unsafe-inline'.
    'style-src-attr': ["'unsafe-inline'"],
    'img-src': ["'self'", 'data:'],
    'frame-src': [TURNSTILE],
    'connect-src': ["'self'"],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  }
  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(' ')}`)
    .join('; ')
}

const rule = (pattern: string, headers: Record<string, string>) =>
  [pattern, ...Object.entries(headers).map(([name, value]) => `  ${name}: ${value}`)].join('\n')

const IMMUTABLE = 'public, max-age=31536000, immutable'
/** Vite's default asset name: `[name]-[hash][extname]`, with an 8-character hash. */
const HASHED_NAME = /-[\w-]{8}\.[a-z0-9]+$/i

/**
 * Files in /assets without a content hash (e.g. a public/assets/ folder copied
 * as is): they must not be cached as immutable, or an edit would never reach
 * returning visitors. Each one gets a rule that detaches the header.
 */
async function unhashedAssets(): Promise<string[]> {
  const files = await readdir(assetsDir, { recursive: true, withFileTypes: true })
  return files
    .filter((entry) => entry.isFile() && !HASHED_NAME.test(entry.name))
    .map((entry) => path.relative(clientDir, path.join(entry.parentPath, entry.name)))
}

// A public/_headers would be copied to dist/client and silently replaced here:
// headers belong in this script (or worker/securityHeaders.ts) instead.
const existing = await access(headersFile).then(
  () => true,
  () => false,
)
if (existing) {
  throw new Error(
    'dist/client/_headers already exists: move its rules to scripts/security-headers.ts',
  )
}

const hashes = await collectHashes()
const csp = contentSecurityPolicy(hashes)
const unhashed = await unhashedAssets()

const content = [
  '# Generated by scripts/security-headers.ts. Do not edit.',
  rule('/*', { 'Content-Security-Policy': csp, ...BASE_SECURITY_HEADERS }),
  rule('/assets/*', { 'Cache-Control': IMMUTABLE }),
  // `! Header` detaches a header set by an earlier rule (Cloudflare _headers syntax).
  ...unhashed.map((file) => `/${file.split(path.sep).join('/')}\n  ! Cache-Control`),
  // Test addresses (the Worker and its Preview URLs) are never indexed. The
  // placeholder matches one DNS label, which covers both host shapes.
  rule(`https://:host.${WORKERS_DEV_DOMAIN}/*`, NOINDEX_HEADERS),
  '',
].join('\n\n')

await writeFile(headersFile, content)
if (unhashed.length > 0) {
  console.warn(
    boxedWarning([
      'Arquivos sem hash em /assets (sem cache imutável):',
      ...unhashed.map((file) => `  ${file}`),
    ]),
  )
}
console.log(
  `security-headers: _headers (${hashes.scripts.size} script hash(es), ${hashes.styles.size} style hash(es))`,
)
