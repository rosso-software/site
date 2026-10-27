const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]'])

/** Splits the comma-separated `ALLOWED_ORIGINS` var into trimmed entries. */
export function parseAllowedOrigins(value: string): string[] {
  return value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
}

function parseUrl(value: string): URL | undefined {
  try {
    return new URL(value)
  } catch {
    return undefined
  }
}

/** `https://*.example.com` matches `https://a.example.com`, `https://a.b.example.com`, not the apex. */
function matchesEntry(origin: URL, entry: string): boolean {
  const wildcard = /^(https?):\/\/\*\.(.+)$/.exec(entry)
  if (wildcard) {
    const [, protocol, domain] = wildcard
    return (
      origin.protocol === `${protocol}:` &&
      origin.port === '' &&
      origin.hostname.endsWith(`.${domain}`)
    )
  }
  return origin.origin === parseUrl(entry)?.origin
}

/**
 * Checks the `Origin` header of a form submission. A missing or unknown origin
 * is denied. Local origins are accepted only when the Worker itself is served
 * from localhost (`vite dev`/`preview`), so they never work in production and
 * need no config.
 */
export function isAllowedOrigin(
  origin: string | null,
  allowed: readonly string[],
  requestUrl: string,
): boolean {
  if (!origin) return false
  const parsed = parseUrl(origin)
  // `Origin: null` (sandboxed iframes, some redirects) does not parse as a URL.
  if (!parsed) return false

  const requestHostname = parseUrl(requestUrl)?.hostname ?? ''
  if (LOCAL_HOSTNAMES.has(requestHostname) && LOCAL_HOSTNAMES.has(parsed.hostname)) return true

  return allowed.some((entry) => matchesEntry(parsed, entry))
}
