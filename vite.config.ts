import { fileURLToPath, URL } from 'node:url'

import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { projectImagetools } from './imagetools.config.ts'

export default defineConfig({
  plugins: [react(), tailwindcss(), projectImagetools(), cloudflare()],
  // Keeps the env names from the brief (ADR-014): PUBLIC_* values are inlined
  // at build time, so they must be set as build variables in Workers Builds.
  envPrefix: ['VITE_', 'PUBLIC_'],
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
