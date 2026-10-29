/**
 * Cloudflare Worker entry. Only `/api/*` requests reach it (`run_worker_first`);
 * static assets are served by the platform before the Worker runs.
 */

import { handleContact } from './contact'
import { json } from './http'
import { logEvent } from './log'
import { isIndexableHost, NOINDEX_HEADERS } from './securityHeaders'

type Handler = (request: Request, env: Env) => Response | Promise<Response>

/** Routes by path, then by method, so a known path with the wrong method answers 405. */
const ROUTES: Readonly<Record<string, Partial<Record<string, Handler>>>> = {
  '/api/health': { GET: () => json({ ok: true }) },
  '/api/contact': { POST: handleContact },
}

/** Test hosts (workers.dev, previews) must never be indexed, API included. */
function withHostHeaders(response: Response, hostname: string): Response {
  if (!isIndexableHost(hostname)) {
    for (const [name, value] of Object.entries(NOINDEX_HEADERS)) response.headers.set(name, value)
  }
  return response
}

async function route(request: Request, env: Env, pathname: string): Promise<Response> {
  try {
    const methods = ROUTES[pathname]
    if (!methods) return json({ ok: false, error: 'Não encontrado.' }, 404)

    const handler = methods[request.method]
    if (!handler) {
      return json({ ok: false, error: 'Método não permitido.' }, 405, {
        Allow: Object.keys(methods).join(', '),
      })
    }

    return await handler(request, env)
  } catch (error) {
    // Only the error name: messages (e.g. from JSON.parse) can quote the request body.
    logEvent({
      route: pathname,
      status: 500,
      reason: 'unhandled',
      code: error instanceof Error ? error.name : 'unknown',
    })
    return json({ ok: false, error: 'Erro interno. Tente novamente mais tarde.' }, 500)
  }
}

export default {
  async fetch(request, env): Promise<Response> {
    const { pathname, hostname } = new URL(request.url)
    return withHostHeaders(await route(request, env, pathname), hostname)
  },
} satisfies ExportedHandler<Env>
