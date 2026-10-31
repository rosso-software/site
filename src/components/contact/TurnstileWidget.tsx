import { type Ref, useEffect, useEffectEvent, useImperativeHandle, useRef } from 'react'

import { TURNSTILE_SLOT } from '@/components/contact/FormField'

/** Subset of the Turnstile API used here (explicit rendering). */
type TurnstileRenderOptions = {
  sitekey: string
  theme: 'dark'
  language: string
  size: 'flexible' | 'compact'
  callback: (token: string) => void
  'expired-callback': () => void
  'error-callback': () => void
}

type TurnstileApi = {
  render(container: HTMLElement, options: TurnstileRenderOptions): string | undefined
  reset(widgetId: string): void
  remove(widgetId: string): void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

/**
 * The flexible widget is at least 300px wide. On narrower forms (phones under
 * ~375px) it would overflow the page, so the compact one (150×140) is used.
 * The reserved height follows the same threshold through the `form` container
 * query (here and in the skeleton), so the swap does not shift the layout.
 */
const FLEXIBLE_MIN_WIDTH = 300 // keep in sync with TURNSTILE_SLOT

/** Shared across mounts: the script is injected once per page, and only when the form needs it. */
let scriptPromise: Promise<TurnstileApi> | undefined

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile)

  scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile_missing'))
    script.onerror = () => {
      // Allow a retry on the next mount (e.g. "send another message").
      scriptPromise = undefined
      script.remove()
      reject(new Error('turnstile_load_failed'))
    }
    document.head.append(script)
  })
  return scriptPromise
}

/** Imperative handle: a token is single-use, so the form resets the widget after each send. */
export type TurnstileHandle = {
  reset(): void
}

type Props = {
  siteKey: string
  /** New token, or `null` when it expired, failed or was reset. */
  onToken: (token: string | null) => void
  /** The Turnstile script could not be loaded. */
  onLoadError: () => void
  ref?: Ref<TurnstileHandle>
}

/**
 * Cloudflare Turnstile in explicit mode. The widget fills the form width
 * (`size: flexible`, or `compact` on very narrow forms) and keeps a fixed
 * height, so the form does not shift when it appears. Removed on unmount
 * (StrictMode-safe).
 */
export function TurnstileWidget({ siteKey, onToken, onLoadError, ref }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetIdRef = useRef<string | undefined>(undefined)

  const emitToken = useEffectEvent((token: string | null) => onToken(token))
  const emitLoadError = useEffectEvent(() => onLoadError())

  useImperativeHandle(
    ref,
    () => ({
      reset() {
        const widgetId = widgetIdRef.current
        if (widgetId && window.turnstile) window.turnstile.reset(widgetId)
        onToken(null)
      },
    }),
    [onToken],
  )

  useEffect(() => {
    let cancelled = false

    loadTurnstile()
      .then((api) => {
        const container = containerRef.current
        if (cancelled || !container) return
        widgetIdRef.current = api.render(container, {
          sitekey: siteKey,
          theme: 'dark',
          language: 'pt-br',
          size: container.clientWidth >= FLEXIBLE_MIN_WIDTH ? 'flexible' : 'compact',
          callback: (token) => emitToken(token),
          'expired-callback': () => emitToken(null),
          // The widget shows its own error and retries; the form only drops the token.
          'error-callback': () => emitToken(null),
        })
      })
      .catch(() => {
        if (!cancelled) emitLoadError()
      })

    return () => {
      cancelled = true
      const widgetId = widgetIdRef.current
      if (widgetId) window.turnstile?.remove(widgetId)
      widgetIdRef.current = undefined
    }
  }, [siteKey])

  // 65px: flexible widget; 140px: compact one (see FLEXIBLE_MIN_WIDTH).
  return <div ref={containerRef} className={TURNSTILE_SLOT} />
}
