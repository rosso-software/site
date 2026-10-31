import { useRef } from 'react'

import { ProjectCard } from '@/components/portfolio/ProjectCard'
import { Section } from '@/components/ui/Section'
import { projects as defaultProjects, type Project } from '@/data/projects'
import { sections } from '@/data/sections'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/animation/gsap'
import { MOTION_CONDITIONS, type MotionConditions } from '@/lib/animation/presets'
import { formatCounter } from '@/lib/format'

/** Minimum space between the fixed header and the pinned track, in px (kept small for short screens). */
const PIN_GAP = 16

/**
 * Below this travel (px) there is nothing worth pinning: a single card can be
 * a few pixels wider than the column (76vw vs. the column width), and a pin
 * that scrolls 6px only adds dead scroll.
 */
const MIN_TRAVEL = 64

/**
 * Horizontal travel of the track, in px: how far it moves until the last
 * card's right edge meets the right edge of the column (the pin box). The
 * track itself bleeds to the viewport edge, so its own overflow is not the
 * measure. Up to `MIN_TRAVEL`, nothing is pinned.
 */
function trackTravel(pin: HTMLElement, track: HTMLElement): number {
  const last = track.lastElementChild
  if (!(last instanceof HTMLElement)) return 0
  return last.offsetLeft + last.offsetWidth - pin.clientWidth
}

/** Height of the fixed header (`--spacing-header`, a rem token), in px. */
function headerHeight(): number {
  const root = getComputedStyle(document.documentElement)
  return parseFloat(root.getPropertyValue('--spacing-header')) * parseFloat(root.fontSize)
}

/**
 * Pins the portfolio and turns the vertical scroll into the track's `x`.
 * Returns the function that undoes everything (pin, transform, listeners).
 *
 * - `data-pinned` switches the track from native horizontal scroll to
 *   `overflow: visible` (CSS) and shows the progress indicator. It is set
 *   before the trigger is created, so the first measurement already sees it.
 * - The scroll distance equals the horizontal travel (1:1), recomputed on
 *   every refresh (`invalidateOnRefresh`). The track bleeds to the right edge
 *   of the viewport; the travel stops when the last card lines up with the
 *   column.
 * - `refreshPriority: 1`: when a resize recreates the pin, it is created after
 *   the triggers of the sections below; refreshing it first adds its pin
 *   spacing to their positions.
 * - Keyboard: focusing a card scrolls the page to the point of the pin where
 *   that card sits at the start of the track, so the focused link is visible.
 */
function createHorizontalScroll(
  pin: HTMLElement,
  track: HTMLElement,
  scrollTo: (top: number) => void,
): () => void {
  const cards = gsap.utils.toArray<HTMLElement>(':scope > li', track)
  const counter = pin.querySelector('[data-portfolio-current]')
  const bar = pin.querySelector('[data-portfolio-progress]')

  // Layout measured once per refresh, so scrolling never reads layout.
  let travel = 0
  let viewport = 0
  let offsets: number[] = []
  let widths: number[] = []
  let current = -1

  const measure = () => {
    travel = trackTravel(pin, track)
    viewport = track.clientWidth
    offsets = cards.map((card) => card.offsetLeft)
    widths = cards.map((card) => card.offsetWidth)
  }

  /** Index of the card with the most visible width at a given `x`. */
  const mostVisible = (x: number) => {
    let best = 0
    let bestWidth = -Infinity
    offsets.forEach((offset, index) => {
      const left = offset + x
      const visible = Math.min(left + (widths[index] ?? 0), viewport) - Math.max(left, 0)
      if (visible > bestWidth) {
        best = index
        bestWidth = visible
      }
    })
    return best
  }

  // The bar is hidden whenever the track is not pinned, so its scale is left as is on teardown.
  const setBar = bar ? (gsap.quickSetter(bar, 'scaleX') as (value: number) => void) : () => {}

  const showProgress = (progress: number) => {
    setBar(progress)
    const index = mostVisible(-progress * travel)
    if (index !== current && counter) {
      current = index
      counter.textContent = formatCounter(index + 1)
    }
  }

  pin.setAttribute('data-pinned', '')
  measure()

  let trigger: ScrollTrigger | undefined
  const context = gsap.context(() => {
    const tween = gsap.to(track, {
      x: () => -trackTravel(pin, track),
      ease: 'none',
      scrollTrigger: {
        trigger: pin,
        pin: true,
        scrub: true,
        start: () => {
          const header = headerHeight()
          const centered = header + (window.innerHeight - header - pin.offsetHeight) / 2
          return `top ${Math.max(header + PIN_GAP, centered)}px`
        },
        end: () => `+=${trackTravel(pin, track)}`,
        invalidateOnRefresh: true,
        refreshPriority: 1,
        onRefresh: (self) => {
          measure()
          showProgress(self.progress)
        },
        onUpdate: (self) => showProgress(self.progress),
      },
    })
    trigger = tween.scrollTrigger
    showProgress(trigger?.progress ?? 0)
  })

  const onFocusIn = (event: FocusEvent) => {
    const index = cards.findIndex((card) => card.contains(event.target as Node))
    if (index < 0 || !trigger || travel <= 0) return

    const progress = gsap.utils.clamp(0, 1, (offsets[index] ?? 0) / travel)
    scrollTo(trigger.start + progress * (trigger.end - trigger.start))
  }
  track.addEventListener('focusin', onFocusIn)

  return () => {
    track.removeEventListener('focusin', onFocusIn)
    context.revert()
    pin.removeAttribute('data-pinned')
  }
}

/**
 * Section 02: projects. A single column of cards on mobile and tablet; on
 * desktop, a horizontal track of cards sized by `--spacing-portfolio-card`
 * (up to 76vw, capped by the screen height) that bleeds to the right edge, so
 * the next card shows at the side, pinned and moved by the vertical scroll.
 *
 * The horizontal layout only exists with motion allowed (`lg:motion-safe:`):
 * with reduced motion, desktop keeps the single column of large cards. Without JS, the track
 * keeps its native horizontal scroll (and snap). The pin only exists while the
 * track overflows: when every card fits, nothing is pinned. That depends on
 * the layout, so it is checked again after every ScrollTrigger refresh
 * (resize included) and the pin is created or removed when it changes.
 */
type Props = {
  /** Projects to show; defaults to `src/data/projects.ts` (the dev worst-case page passes fixtures). */
  projects?: Project[]
}

export function Portfolio({ projects = defaultProjects }: Props) {
  const pinRef = useRef<HTMLDivElement>(null)
  const { scrollTo } = useSmoothScroll()

  useGSAP(
    () => {
      const pin = pinRef.current
      const track = pin?.querySelector<HTMLElement>('[data-portfolio-track]')
      if (!pin || !track) return

      const mm = gsap.matchMedia()
      mm.add(MOTION_CONDITIONS, (context) => {
        const { isDesktop, reduceMotion } = context.conditions as MotionConditions
        if (!isDesktop || reduceMotion) return

        let destroy: (() => void) | null = null
        /** Creates or removes the pin to match the layout. True if it changed. */
        const sync = () => {
          const overflows = trackTravel(pin, track) > MIN_TRAVEL
          if (overflows === (destroy !== null)) return false
          if (destroy) {
            destroy()
            destroy = null
          } else {
            destroy = createHorizontalScroll(pin, track, scrollTo)
          }
          return true
        }
        sync()

        // Deferred to the next frame: creating or killing a pin inside the
        // refresh itself would leave the positions below it stale. A change
        // asks for one more refresh, whose own check then finds nothing to do.
        let frame = 0
        const onRefresh = () => {
          cancelAnimationFrame(frame)
          frame = requestAnimationFrame(() => {
            if (sync()) ScrollTrigger.refresh()
          })
        }
        ScrollTrigger.addEventListener('refresh', onRefresh)

        return () => {
          ScrollTrigger.removeEventListener('refresh', onRefresh)
          cancelAnimationFrame(frame)
          destroy?.()
        }
      })
    },
    { scope: pinRef },
  )

  return (
    <Section section={sections.portfolio} divider className="overflow-x-clip">
      <div ref={pinRef} data-portfolio-pin className="group/pin">
        <ul
          data-portfolio-track
          className="relative grid grid-cols-1 gap-8 group-data-pinned/pin:snap-none group-data-pinned/pin:overflow-x-visible group-data-pinned/pin:pb-0 sm:gap-10 lg:motion-safe:mr-[calc(50%-50vw)] lg:motion-safe:flex lg:motion-safe:snap-x lg:motion-safe:snap-mandatory lg:motion-safe:gap-8 lg:motion-safe:overflow-x-auto lg:motion-safe:pb-6"
        >
          {projects.map((project, index) => (
            <li
              key={project.slug}
              data-reveal
              className="lg:motion-safe:w-portfolio-card lg:motion-safe:shrink-0 lg:motion-safe:snap-start"
            >
              <ProjectCard project={project} index={index + 1} />
            </li>
          ))}
        </ul>

        {/* Pin progress: decorative (the cards' links are the real navigation), only while pinned. */}
        <div
          aria-hidden="true"
          className="mt-5 hidden items-center gap-6 group-data-pinned/pin:flex"
        >
          <span className="font-display text-sm text-muted tabular-nums">
            <span data-portfolio-current className="text-fg">
              {formatCounter(1)}
            </span>{' '}
            / {formatCounter(projects.length)}
          </span>
          <span className="h-px flex-1 bg-border">
            <span data-portfolio-progress className="block h-full origin-left bg-brand" />
          </span>
        </div>
      </div>
    </Section>
  )
}
