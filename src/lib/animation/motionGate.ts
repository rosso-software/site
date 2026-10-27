/**
 * The "motion gate": the inline script in each HTML `<head>` adds `.js-motion`
 * to `<html>` before first paint (only when motion is allowed), and global.css
 * hides the initial state of animated elements under that class.
 *
 * The home page also gets `.js-intro` on the first visit of the session (no
 * URL hash): global.css shows the brand intro overlay under it (ADR-018).
 *
 * Safety net: if the app has not marked itself ready within a few seconds
 * (JS failed or is very slow), the same script removes both classes and the
 * content shows up without animation.
 */

const GATE_CLASS = 'js-motion'
const INTRO_CLASS = 'js-intro'

/** Set on `<html>` by `markMotionReady()`; read by the timeout in the `<head>` script. */
const READY_ATTRIBUTE = 'data-motion-ready'

/** Session flag for "intro already played". Duplicated in the `<head>` script of index.html. */
const INTRO_SEEN_KEY = 'rosso:intro-seen'

/** Fired once, when the intro curtain starts uncovering the page. */
const INTRO_REVEAL_EVENT = 'rosso:intro-reveal'

let introRevealed = false

/** Tells the `<head>` safety timeout that the app is running. Call before hydrating. */
export function markMotionReady(): void {
  document.documentElement.setAttribute(READY_ATTRIBUTE, '')
}

/**
 * Whether entrance animations may still run. False once the safety timeout
 * has removed `.js-motion`: the content is already visible, and animating it
 * from `opacity: 0` would make it blink. Client-only (call inside `useGSAP`).
 */
export function isMotionGateActive(): boolean {
  return document.documentElement.classList.contains(GATE_CLASS)
}

/** Whether the intro overlay is covering the page and still has to play. Client-only. */
export function isIntroPending(): boolean {
  return isMotionGateActive() && document.documentElement.classList.contains(INTRO_CLASS)
}

/**
 * Records that the intro played, so the next page loads of the session skip
 * it. Called when it starts (a reload midway does not replay it); storage
 * errors (private mode, blocked storage) only mean the intro may play again.
 */
export function markIntroSeen(): void {
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, '1')
  } catch {
    // Not critical.
  }
}

/** Starts the entrances waiting on the intro. Idempotent. */
export function revealSite(): void {
  if (introRevealed) return
  introRevealed = true
  document.dispatchEvent(new Event(INTRO_REVEAL_EVENT))
}

/** Calls `callback` when the intro uncovers the page. Returns the unsubscribe function. */
export function onIntroReveal(callback: () => void): () => void {
  if (introRevealed) {
    callback()
    return () => {}
  }
  document.addEventListener(INTRO_REVEAL_EVENT, callback, { once: true })
  return () => document.removeEventListener(INTRO_REVEAL_EVENT, callback)
}

/** Removes the overlay (and its scroll lock) and makes sure the page was revealed. */
export function finishIntro(): void {
  document.documentElement.classList.remove(INTRO_CLASS)
  revealSite()
}
