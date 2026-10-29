import { fileURLToPath, URL } from 'node:url'

import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

import { projectImagetools } from './imagetools.config.ts'

/**
 * Build-time check of the public env (ADR-014): without the Turnstile site key
 * the contact form ships disabled, which is easy to miss in a green build. It
 * warns instead of failing, so a missing variable never blocks a deploy.
 */
function publicEnvCheck(): Plugin {
  return {
    name: 'rosso:public-env-check',
    apply: 'build',
    // The key only matters for the browser bundle (and one warning is enough).
    applyToEnvironment: (environment) => environment.name === 'client',
    buildStart() {
      const { mode, root, logger } = this.environment.config
      if (loadEnv(mode, root, 'PUBLIC_').PUBLIC_TURNSTILE_SITE_KEY?.trim()) return

      const where = process.env.WORKERS_CI ? 'NESTE DEPLOY (Workers Builds)' : 'NESTE BUILD'
      const lines = [
        `PUBLIC_TURNSTILE_SITE_KEY ausente: formulário de contato DESATIVADO ${where}.`,
        'Cadastre a variável em Settings > Build > Variables and secrets (Workers Builds)',
        'ou no .env local e rode o build de novo.',
      ]
      const width = Math.max(...lines.map((line) => line.length))
      const border = `+${'-'.repeat(width + 2)}+`
      logger.warn(
        ['', border, ...lines.map((line) => `| ${line.padEnd(width)} |`), border, ''].join('\n'),
      )
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), projectImagetools(), cloudflare(), publicEnvCheck()],
  // Keeps the env names from the brief (ADR-014): PUBLIC_* values are inlined
  // at build time, so they must be set as build variables in Workers Builds.
  envPrefix: ['VITE_', 'PUBLIC_'],
  // Vite's default CORS echoes localhost origins on every response, /api/*
  // included. Off, so dev and preview behave like production, where the
  // Worker sends no CORS headers at all (ADR-019).
  server: { cors: false },
  preview: { cors: false },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  environments: {
    // Scoped to the client: a top-level `build.rolldownOptions.input` would
    // also apply to the Worker environment created by the Cloudflare plugin.
    client: {
      build: {
        // Two HTML entries, one per page (ADR-005).
        rolldownOptions: {
          input: {
            main: fileURLToPath(new URL('./index.html', import.meta.url)),
            privacidade: fileURLToPath(new URL('./privacidade.html', import.meta.url)),
          },
        },
      },
    },
  },
})
