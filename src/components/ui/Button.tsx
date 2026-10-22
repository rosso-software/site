import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/cn'

type Variant = 'primary' | 'outline'
type Size = 'md' | 'lg'

type BaseProps = {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
}

type LinkProps = BaseProps & Omit<ComponentProps<'a'>, keyof BaseProps> & { href: string }
type NativeButtonProps = BaseProps &
  Omit<ComponentProps<'button'>, keyof BaseProps> & { href?: undefined }

/** Renders an `<a>` when `href` is given, otherwise a `<button>`. */
type Props = LinkProps | NativeButtonProps

const VARIANTS: Record<Variant, string> = {
  // White on #9B111E is 8.4:1 (ADR-011).
  primary: 'bg-brand text-fg hover:bg-brand/85',
  outline: 'border border-border text-fg hover:border-brand',
}

const SIZES: Record<Size, string> = {
  md: 'h-10 px-5 text-sm',
  lg: 'h-12 px-7 text-base',
}

const BASE =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50'

/** Call-to-action button with `primary` (carmine) and `outline` variants. */
export function Button(props: Props) {
  if (props.href !== undefined) {
    const { variant = 'primary', size = 'md', className, children, ...anchorProps } = props
    return (
      <a className={cn(BASE, VARIANTS[variant], SIZES[size], className)} {...anchorProps}>
        {children}
      </a>
    )
  }

  const {
    variant = 'primary',
    size = 'md',
    className,
    children,
    type = 'button',
    ...buttonProps
  } = props
  return (
    <button
      type={type}
      className={cn(BASE, VARIANTS[variant], SIZES[size], className)}
      {...buttonProps}
    >
      {children}
    </button>
  )
}
