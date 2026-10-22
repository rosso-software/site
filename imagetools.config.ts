import { imagetools } from 'vite-imagetools'

/**
 * Responsive variants for portfolio screenshots (ADR-013). Importing an image
 * with `?project` expands to these directives, so widths and formats live in
 * one place instead of in every import.
 */
const PROJECT_DIRECTIVES = {
  w: '480;800;1200',
  format: 'avif;webp',
  as: 'picture',
} as const

/**
 * vite-imagetools configured for the project. Shared by `vite.config.ts` and
 * `scripts/prerender.ts`: both builds import the images, and identical options
 * keep the hashed file names identical.
 */
export function projectImagetools() {
  return imagetools({
    defaultDirectives: (url) =>
      new URLSearchParams(url.searchParams.has('project') ? PROJECT_DIRECTIVES : {}),
  })
}
