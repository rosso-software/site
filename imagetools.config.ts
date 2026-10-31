import { imagetools } from 'vite-imagetools'

/**
 * Responsive variants for portfolio screenshots (ADR-013). Importing an image
 * with `?project` expands to these directives, so widths and formats live in
 * one place instead of in every import.
 *
 * 1600 and 2000 serve the large desktop cards (up to ~76vw, more on 2x
 * screens). A phone never needs them: at 390px and 3x the card is ~1050
 * device pixels wide, so the browser stops at 1200. Sources are 2000×1250
 * (README, "Artes do portfólio"): a smaller source would be upscaled.
 */
const PROJECT_DIRECTIVES = {
  w: '480;800;1200;1600;2000',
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
