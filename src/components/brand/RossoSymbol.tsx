import type { Ref } from 'react'

import {
  SYMBOL_PATHS,
  SYMBOL_STROKE_WIDTH,
  SYMBOL_VIEWBOX,
  type SymbolPart,
} from '@/components/brand/symbolPaths'

type Props = {
  className?: string
  /**
   * Accessible name. When omitted the symbol is treated as decorative
   * (`aria-hidden`), e.g. next to the visible "rosso software" wordmark.
   */
  title?: string
  ref?: Ref<SVGSVGElement>
  /** Refs to each letterform path, used by the hero draw animation (`getTotalLength()`). */
  pathRefs?: Partial<Record<SymbolPart, Ref<SVGPathElement>>>
}

const PARTS: readonly SymbolPart[] = ['r', 's']

/**
 * Outlined Rosso Software symbol, inlined so its color follows `currentColor`
 * and its strokes can be animated.
 */
export function RossoSymbol({ className, title, ref, pathRefs }: Props) {
  const a11yProps = title
    ? ({ role: 'img', 'aria-label': title } as const)
    : ({ 'aria-hidden': true } as const)

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={SYMBOL_VIEWBOX}
      fill="none"
      stroke="currentColor"
      strokeWidth={SYMBOL_STROKE_WIDTH}
      strokeLinejoin="round"
      focusable="false"
      className={className}
      {...a11yProps}
    >
      {PARTS.map((part) => (
        <path key={part} ref={pathRefs?.[part]} d={SYMBOL_PATHS[part]} data-symbol-part={part} />
      ))}
    </svg>
  )
}
