// @ts-check
import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import jsxA11y from 'eslint-plugin-jsx-a11y-x'
import reactHooks from 'eslint-plugin-react-hooks'
import { reactRefresh } from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig([
  globalIgnores([
    'dist',
    'coverage',
    '.wrangler',
    'worker-configuration.d.ts',
    'test-results',
    'playwright-report',
  ]),

  {
    files: ['**/*.{js,ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },

  // Browser app
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite(),
      jsxA11y.configs.recommended,
    ],
    languageOptions: { globals: globals.browser },
  },
  {
    // Build-time entries are not hot-reloaded modules.
    files: ['src/prerender.tsx', 'src/**/main.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },

  // Cloudflare Worker
  {
    files: ['worker/**/*.ts'],
    languageOptions: { globals: globals.serviceworker },
  },

  // Node: configs, build scripts, unit and e2e tests
  {
    files: ['*.{js,ts}', 'scripts/**/*.ts', 'tests/**/*.ts', 'e2e/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
])
