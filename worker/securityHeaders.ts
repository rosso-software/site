/**
 * Security headers shared by the Worker (API responses) and by
 * `scripts/security-headers.ts`, which writes them, plus the page CSP, to the
 * static assets' `_headers` file. Single source, so both stay in sync (ADR-019).
 */
export const BASE_SECURITY_HEADERS = {
  // No `preload`: it is hard to undo and commits every subdomain for good.
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
} as const satisfies Record<string, string>

/** JSON responses load nothing and are never framed. */
export const API_CONTENT_SECURITY_POLICY = "default-src 'none'; frame-ancestors 'none'"

/** The only host meant to be indexed by search engines. */
export const PRODUCTION_HOST = 'rossosoftware.com'

/**
 * workers.dev subdomain of the account: serves the Worker
 * (`rosso-site.rosso-software.workers.dev`) and its Preview URLs. Test
 * addresses must never show up in search results.
 */
export const WORKERS_DEV_DOMAIN = 'rosso-software.workers.dev'

export const NOINDEX_HEADERS = { 'X-Robots-Tag': 'noindex, nofollow' } as const

/** Everything except the production host (workers.dev, previews, localhost) is `noindex`. */
export function isIndexableHost(hostname: string): boolean {
  return hostname === PRODUCTION_HOST
}
