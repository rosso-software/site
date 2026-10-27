/**
 * Geometry of the carmine traces that run along the hero grid (ADR-018).
 * Decoration, not content: it lives next to `HeroGrid` instead of `src/data`.
 *
 * Coordinates are grid lines counted from the center of the grid layer
 * (`[0, 0]` is the line crossing nearest the center), so the drawing stays
 * centered under the radial mask at any viewport width.
 */

/** A grid line crossing: `[column, row]`, from the center. */
export type GridPoint = readonly [col: number, row: number]

export type GridTrace = {
  /** Vertices of the path; consecutive points must share a column or a row. */
  points: readonly GridPoint[]
  /** Seconds after the traces start before this one first runs. */
  delay: number
  /** Pause between runs, in seconds. */
  repeatDelay: number
  /** Where it runs: each layout has its own open areas around the text. */
  screens: 'all' | 'desktop' | 'mobile'
}

/** One straight stretch of a trace, along a single grid line. */
export type GridSegment = {
  axis: 'x' | 'y'
  /** Row (axis `x`) or column (axis `y`) of the grid line it runs on. */
  line: number
  /** Lowest column (axis `x`) or row (axis `y`) it covers. */
  start: number
  /** Length in cells. */
  cells: number
  /** Runs toward lower columns/rows (left or up). */
  reverse: boolean
}

/*
 * Routed through the open bands around the text, so the snakes are not lost
 * behind the headline. At 1440×900, row k sits at y ≈ 450 + (k − 0.5) × 64 and
 * column k at x ≈ 720 + (k − 0.5) × 64; at 390×844 the center is (195, 422).
 */
export const GRID_TRACES: readonly GridTrace[] = [
  {
    // Desktop: down the column right of the headline, ending in the band under it.
    points: [
      [12, -5],
      [8, -5],
      [8, -1],
      [10, -1],
      [10, 3],
      [7, 3],
      [7, 4],
      [1, 4],
    ],
    delay: 0,
    repeatDelay: 4,
    screens: 'desktop',
  },
  {
    // Both: zigzag in the band between the header and the eyebrow.
    points: [
      [-4, -4],
      [-1, -4],
      [-1, -5],
      [2, -5],
      [2, -4],
      [5, -4],
    ],
    delay: 1.2,
    repeatDelay: 3.5,
    screens: 'all',
  },
  {
    // Desktop: the bands under the headline and under the subtitle.
    points: [
      [-12, 6],
      [-8, 6],
      [-8, 4],
      [-3, 4],
      [-3, 6],
      [3, 6],
    ],
    delay: 2.6,
    repeatDelay: 5,
    screens: 'desktop',
  },
  {
    // Mobile: between the calls to action and the scroll hint.
    points: [
      [5, 5],
      [1, 5],
      [1, 6],
      [-2, 6],
      [-2, 5],
      [-5, 5],
    ],
    delay: 2.6,
    repeatDelay: 4,
    screens: 'mobile',
  },
]

/**
 * Splits a trace into straight segments. Throws on a diagonal step: the
 * prerender renders the grid, so an invalid path fails `npm run build`.
 */
export function toSegments(points: readonly GridPoint[]): GridSegment[] {
  return points.slice(1).map(([col, row], index) => {
    const [prevCol, prevRow] = points[index] ?? [col, row]
    if (prevRow === row && prevCol !== col) {
      return {
        axis: 'x',
        line: row,
        start: Math.min(prevCol, col),
        cells: Math.abs(col - prevCol),
        reverse: col < prevCol,
      }
    }
    if (prevCol === col && prevRow !== row) {
      return {
        axis: 'y',
        line: col,
        start: Math.min(prevRow, row),
        cells: Math.abs(row - prevRow),
        reverse: row < prevRow,
      }
    }
    throw new Error(`Grid trace step [${prevCol}, ${prevRow}] → [${col}, ${row}] is not straight`)
  })
}
