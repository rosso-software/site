import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vitest/config'

// Own config on purpose: vite.config.ts carries the Cloudflare plugin, which
// would start workerd. Unit tests run in Node, with the same `@` alias.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
})
