/**
 * Cloudflare Worker entry. Only `/api/*` requests reach it (`run_worker_first`);
 * static assets are served by the platform before the Worker runs.
 */

const json = (body: unknown, status = 200): Response =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })

export default {
  fetch(request): Response {
    const { pathname } = new URL(request.url)

    try {
      if (pathname === '/api/health' && request.method === 'GET') {
        return json({ ok: true })
      }

      return json({ ok: false, error: 'Não encontrado.' }, 404)
    } catch (error) {
      // Internal details go to the logs only, never to the client.
      console.error('Unhandled worker error', error)
      return json({ ok: false, error: 'Erro interno. Tente novamente mais tarde.' }, 500)
    }
  },
} satisfies ExportedHandler<Env>
