import { cn } from '@/lib/cn'

type Props = {
  /** `false`: two lines (menu). `true`: an X (close). Changes animate. */
  open: boolean
  /** Plays the menu → X change on mount (the close button inside the open menu). */
  animateIn?: boolean
  className?: string
}

const LINE =
  'absolute inset-x-1 h-[1.5px] rounded-full bg-current transition-[translate,rotate] duration-300 ease-out motion-reduce:transition-none'

/**
 * Menu icon that morphs between two lines and an X, animating only the
 * `translate` and `rotate` of each line. Decorative: the button carries the label.
 */
export function MenuIcon({ open, animateIn = false, className }: Props) {
  const lineAnimation = animateIn && 'animate-menu-icon-in motion-reduce:animate-none'

  return (
    <span aria-hidden="true" className={cn('relative block size-6', className)}>
      <span
        className={cn(LINE, 'top-[7.25px]', open && 'translate-y-1 rotate-45', lineAnimation)}
      />
      <span
        className={cn(LINE, 'top-[15.25px]', open && '-translate-y-1 -rotate-45', lineAnimation)}
      />
    </span>
  )
}
