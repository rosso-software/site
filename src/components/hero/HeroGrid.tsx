/**
 * Hero background grid, purely decorative. Two nested layers so the scroll
 * parallax (outer, `data-hero-grid-scroll`) and the pointer drift (inner,
 * `data-hero-grid-pointer`) never animate the same transform. Both layers are
 * oversized so the movement never uncovers an edge. Animated by `Hero`.
 */
export function HeroGrid() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div data-hero-grid-scroll className="absolute inset-x-0 -inset-y-[10%]">
        <div data-hero-grid-pointer className="absolute -inset-8 bg-grid" />
      </div>
    </div>
  )
}
