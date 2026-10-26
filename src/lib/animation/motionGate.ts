/**
 * The "motion gate": the inline script in each HTML `<head>` adds `.js-motion`
 * to `<html>` before first paint (only when motion is allowed), and global.css
 * hides the initial state of animated elements under that class.
 *
 * Safety net: if the app has not marked itself ready within a few seconds
 * (JS failed or is very slow), the same script removes `.js-motion` and the
 * content shows up without animation.
 */

const GATE_CLASS = 'js-motion'

/** Set on `<html>` by `markMotionReady()`; read by the timeout in the `<head>` script. */
const READY_ATTRIBUTE = 'data-motion-ready'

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
