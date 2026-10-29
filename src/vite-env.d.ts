/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** WhatsApp number, digits only, with country (55) and area code. Inlined at build time. */
  readonly PUBLIC_WHATSAPP_NUMBER?: string
  /** Cloudflare Turnstile site key (public), read by the contact form. Inlined at build time. */
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** Portfolio screenshots: `?project` expands to AVIF/WebP variants (imagetools.config.ts). */
declare module '*?project' {
  // Import inside the block: a top-level import would turn this file into a
  // module and break the global `ImportMetaEnv` declarations above.
  import type { Picture } from 'vite-imagetools'
  const picture: Picture
  export default picture
}
