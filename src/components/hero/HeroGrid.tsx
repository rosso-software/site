import { useRef, type CSSProperties } from 'react'

import { GRID_TRACES, toSegments, type GridSegment } from '@/components/hero/gridTraces'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/animation/gsap'
import { isIntroPending, onIntroReveal } from '@/lib/animation/motionGate'
import { DURATION, MEDIA, MOTION_CONDITIONS, type MotionConditions } from '@/lib/animation/presets'
import { cn } from '@/lib/cn'

/** Maximum drift of the grid toward the pointer, in px. */
const POINTER_SHIFT = 12

/** Length of the lit stretch of a trace, in cells. */
const SNAKE_CELLS = 4

/** Trace speed, in cells per second. */
const SNAKE_SPEED = 8

/** Seconds between the page being uncovered and the first trace (after the hero entrance). */
const TRACES_START = 1

// Computed at module load: an invalid path throws during the prerender.
const TRACES = GRID_TRACES.map((trace) => ({ ...trace, segments: toSegments(trace.points) }))

/** Position of grid line `k` (see `bg-grid` in global.css). */
const gridLine = (k: number) => `calc(50% + ${k - 0.5} * var(--spacing-grid))`

/** Length of `cells` cells, plus the 1px of the line where the segment ends (the corner). */
const gridLength = (cells: number) => `calc(${cells} * var(--spacing-grid) + 1px)`

const snakeLength = `calc(${SNAKE_CELLS} * var(--spacing-grid))`

/** The bar's gradient fades the tail and keeps the rest, up to the head (the moving end), solid. */
const BAR_GRADIENT = {
  right: 'bg-linear-to-r',
  left: 'bg-linear-to-l',
  down: 'bg-linear-to-b',
  up: 'bg-linear-to-t',
} as const

function segmentStyles({ axis, line, start, cells }: GridSegment): {
  track: CSSProperties
  bar: CSSProperties
} {
  return axis === 'x'
    ? {
        track: { top: gridLine(line), left: gridLine(start), width: gridLength(cells), height: 1 },
        bar: { width: snakeLength, height: '100%' },
      }
    : {
        track: { left: gridLine(line), top: gridLine(start), height: gridLength(cells), width: 1 },
        bar: { height: snakeLength, width: '100%' },
      }
}

function barDirection({ axis, reverse }: GridSegment): keyof typeof BAR_GRADIENT {
  if (axis === 'x') return reverse ? 'left' : 'right'
  return reverse ? 'up' : 'down'
}

/**
 * Hero background grid, purely decorative, with its own motion:
 * - scroll parallax on the outer layer (`data-hero-grid-scroll`);
 * - drift toward the pointer on the inner layer (`data-hero-grid-pointer`), on
 *   desktop with a mouse. Two layers so they never animate the same transform;
 *   both are oversized so the movement never uncovers an edge;
 * - carmine traces ("snakes") that run along the grid lines.
 *
 * Each straight stretch of a trace is a 1px track with `overflow: hidden`; a
 * bar as long as the snake slides through it with `xPercent`/`yPercent`. At a
 * constant speed, the next bar enters as the head reaches the corner, so the
 * visible pieces read as one line turning corners. Transform and opacity only,
 * and no layout is measured: the travel is a ratio of cells. The bars start
 * transparent, so without JS or with reduced motion nothing red shows.
 */
export function HeroGrid() {
  const rootRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      const section = root?.parentElement
      if (!root || !section) return

      const mm = gsap.matchMedia()

      // The grid moves slower than the page, for a hint of depth.
      mm.add(MEDIA.motionOk, () => {
        gsap.to('[data-hero-grid-scroll]', {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
        })
      })

      // Pointer drift only with a mouse or trackpad on desktop.
      mm.add(`${MEDIA.motionOk} and ${MEDIA.desktop} and ${MEDIA.finePointer}`, () => {
        const layer = root.querySelector('[data-hero-grid-pointer]')
        if (!layer) return

        const toX = gsap.quickTo(layer, 'x', { duration: DURATION.base, ease: 'power3' })
        const toY = gsap.quickTo(layer, 'y', { duration: DURATION.base, ease: 'power3' })
        // The hero fills the viewport, so the viewport size stands in for the
        // section's and no layout is read on every move.
        const onPointerMove = (event: PointerEvent) => {
          toX((event.clientX / window.innerWidth - 0.5) * 2 * POINTER_SHIFT)
          toY((event.clientY / window.innerHeight - 0.5) * 2 * POINTER_SHIFT)
        }
        section.addEventListener('pointermove', onPointerMove)
        return () => section.removeEventListener('pointermove', onPointerMove)
      })

      // Traces: each layout runs the paths routed around its own text.
      // A decorative loop, so restarting it when crossing `lg` is fine.
      mm.add(MOTION_CONDITIONS, (context) => {
        const { isDesktop, reduceMotion } = context.conditions as MotionConditions
        if (reduceMotion) return

        const traces = gsap.timeline({ paused: true })
        TRACES.forEach((trace, index) => {
          if (trace.screens !== 'all' && trace.screens !== (isDesktop ? 'desktop' : 'mobile'))
            return

          const bars = gsap.utils.toArray<HTMLElement>(
            `[data-grid-trace="${index}"] [data-grid-trace-bar]`,
            root,
          )
          const run = gsap.timeline({ repeat: -1, repeatDelay: trace.repeatDelay })
          let headAt = 0
          trace.segments.forEach((segment, segmentIndex) => {
            // From fully before the track to fully past it, as a share of the bar.
            const past = (100 * segment.cells) / SNAKE_CELLS
            const [from, to] = segment.reverse ? [past, -100] : [-100, past]
            const prop = segment.axis === 'x' ? 'xPercent' : 'yPercent'
            run.fromTo(
              bars[segmentIndex] ?? null,
              { [prop]: from, opacity: 1 },
              {
                [prop]: to,
                duration: (segment.cells + SNAKE_CELLS) / SNAKE_SPEED,
                ease: 'none',
              },
              headAt,
            )
            // The next bar enters when this head reaches the corner.
            headAt += segment.cells / SNAKE_SPEED
          })
          traces.add(run, TRACES_START + trace.delay)
        })

        // Runs only while the hero is on screen, and only after the intro.
        let started = false
        let onScreen = false
        const sync = () => {
          if (started && onScreen) traces.play()
          else traces.pause()
        }
        const visibility = ScrollTrigger.create({
          trigger: root,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => {
            onScreen = self.isActive
            sync()
          },
        })
        onScreen = visibility.isActive
        const begin = () => {
          started = true
          sync()
        }

        if (isIntroPending()) return onIntroReveal(begin)
        begin()
      })
    },
    { scope: rootRef },
  )

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div data-hero-grid-scroll className="absolute inset-x-0 -inset-y-[10%]">
        <div data-hero-grid-pointer className="absolute -inset-8 bg-grid">
          {TRACES.map((trace, index) => (
            <div key={index} data-grid-trace={index}>
              {trace.segments.map((segment, segmentIndex) => {
                const styles = segmentStyles(segment)
                return (
                  <span
                    key={segmentIndex}
                    className="absolute overflow-hidden"
                    style={styles.track}
                  >
                    <span
                      data-grid-trace-bar
                      className={cn(
                        'absolute top-0 left-0 from-transparent via-brand via-40% to-brand opacity-0',
                        BAR_GRADIENT[barDirection(segment)],
                      )}
                      style={styles.bar}
                    />
                  </span>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
