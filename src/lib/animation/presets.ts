/**
 * Shared motion vocabulary. Reveals stay subtle (fade + small translate,
 * 0.6–1s) and only touch `transform` and `opacity`.
 */

/** Durations in seconds. */
export const DURATION = {
  fast: 0.6,
  base: 0.8,
  slow: 1,
} as const

export const EASE = {
  out: 'power3.out',
  inOut: 'power2.inOut',
} as const

/** Default stagger between sibling items (cards, list rows). */
export const STAGGER = 0.08

/** Media queries for `gsap.matchMedia()` conditions. */
export const MEDIA = {
  motionOk: '(prefers-reduced-motion: no-preference)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 768px)',
  mobile: '(max-width: 767.98px)',
} as const

/** Standard reveal: `gsap.from(targets, { ...REVEAL_FROM, scrollTrigger })`. */
export const REVEAL_FROM = {
  opacity: 0,
  y: 24,
  duration: DURATION.base,
  ease: EASE.out,
} as const satisfies gsap.TweenVars
