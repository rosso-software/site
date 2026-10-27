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

/**
 * Brand intro timings, in seconds (ADR-018). The draw goes above the 1s rule
 * on purpose: it is the signature animation and runs once per session.
 * Total: draw 1.2 + hold 0.2 + undraw 0.5 + curtain 0.6 = 2.5s.
 */
export const INTRO = {
  /** Each letterform; the "s" starts halfway through the "r". */
  drawLetter: 0.8,
  hold: 0.2,
  undraw: 0.5,
  curtain: 0.6,
  /** Share of the curtain after which the hero entrance starts. */
  revealAt: 0.4,
  /**
   * If the app hydrates later than this (ms since navigation), the draw is
   * skipped and only the curtain plays, so a slow network never adds 2.5s of
   * black screen on top of the download.
   */
  lateStartMs: 2000,
} as const

export const EASE = {
  out: 'power3.out',
  inOut: 'power2.inOut',
  curtain: 'power3.inOut',
} as const

/** Default stagger between sibling items (cards, list rows). */
export const STAGGER = 0.08

/** Media queries for `gsap.matchMedia()` conditions. Desktop matches Tailwind's `lg`. */
export const MEDIA = {
  motionOk: '(prefers-reduced-motion: no-preference)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 1024px)',
  mobile: '(max-width: 1023.98px)',
  /** Mouse or trackpad: pointer-driven effects are skipped on touch screens. */
  finePointer: '(hover: hover) and (pointer: fine)',
} as const

/**
 * Conditions passed to `mm.add(MOTION_CONDITIONS, (ctx) => …)` in every section.
 * `gsap.matchMedia` only calls the function when at least one condition
 * matches: `motionOk` and `reduceMotion` are complementary, so one of them
 * always does (without it, mobile with motion allowed would match nothing).
 */
export const MOTION_CONDITIONS = {
  isDesktop: MEDIA.desktop,
  motionOk: MEDIA.motionOk,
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
