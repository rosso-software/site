import { RossoSymbol } from '@/components/brand/RossoSymbol'
import { cn } from '@/lib/cn'

type Props = {
  className?: string
  /** Link target; defaults to the home page. */
  href?: string
}

/**
 * Brand lockup: outlined symbol + "rosso software" wordmark (Outfit Regular,
 * lowercase). The link is 44px tall for touch; the negative margin keeps the
 * layout of the 24px lockup.
 */
export function Logo({ className, href = '/' }: Props) {
  return (
    <a
      href={href}
      aria-label="Rosso Software, página inicial"
      className={cn(
        '-my-2.5 inline-flex min-h-11 items-center gap-2.5 font-logo text-lg leading-none font-normal text-fg',
        className,
      )}
    >
      <RossoSymbol className="h-6 w-auto text-brand" />
      <span>rosso software</span>
    </a>
  )
}
