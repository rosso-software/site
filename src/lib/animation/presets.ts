/**
 * Shared motion vocabulary. Reveals stay subtle (fade + small translate,
 * 0.6–1s) and only touch `transform` and `opacity`.
 */

/** Durations in seconds. */
export const DURATION = {
  fast: 0.6,
  base: 0.8,
  slow: 1,
  /**
   * Hero symbol, per letterform. Above the 1s rule on purpose: it is the
   * signature animation and runs once on load (ADR-009).
   */
  draw: 1.2,
} as const

export const EASE = {
  out: 'power3.out',
  inOut: 'power2.inOut',
} as const

/** Default stagger between sibling items (cards, list rows). */
export const STAGGER = 0.08

/** Media queries for `gsap.matchMedia()` conditions. Desktop matches Tailwind's `lg`. */
export const MEDIA = {
  motionOk: '(prefers-reduced-motion: no-preference)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 1024px)',
  mobile: '(max-width: 1023.98px)',
} as const

/** Conditions passed to `mm.add(MOTION_CONDITIONS, (ctx) => …)` in every section. */
export const MOTION_CONDITIONS = {
  isDesktop: MEDIA.desktop,
  reduceMotion: MEDIA.reducedMotion,
} as const

export type MotionConditions = Record<keyof typeof MOTION_CONDITIONS, boolean>

/**
 * Reveal start and end states. Always used with `gsap.fromTo`: the CSS gate
 * (global.css) already hides the targets, so `gsap.from` would read
 * `opacity: 0` as the end value.
 */
export const REVEAL_FROM = { opacity: 0, y: 24 } as const satisfies gsap.TweenVars

export const REVEAL_TO = {
  opacity: 1,
  y: 0,
  duration: DURATION.base,
  ease: EASE.out,
} as const satisfies gsap.TweenVars
