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
