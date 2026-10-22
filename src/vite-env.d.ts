/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** WhatsApp number, digits only, with country (55) and area code. Inlined at build time. */
  readonly PUBLIC_WHATSAPP_NUMBER?: string
  /** Cloudflare Turnstile site key (public). Used from Sprint 4 on. */
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
