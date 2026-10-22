/**
 * Accordion primitives from shadcn/ui (MIT, https://ui.shadcn.com/docs/components/accordion),
 * built on Radix Accordion (keyboard support, ARIA, `h3` headers).
 * Restyled with the project tokens; the plus icon is inline (no icon library).
 * The height animation from shadcn was dropped (it animates `height`, against
 * the transform/opacity rule): content fades in instead.
 */
import { Accordion as AccordionPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

function Accordion(props: ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} />
}

function AccordionItem({ className, ...props }: ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn('border-b border-border', className)}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          'group flex flex-1 items-start justify-between gap-6 py-6 text-left font-display text-lg font-medium text-fg transition-colors hover:text-brand-light sm:text-xl',
          className,
        )}
        {...props}
      >
        {children}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="mt-1 size-5 shrink-0 text-muted transition-transform duration-200 group-data-[state=open]:rotate-45 motion-reduce:transition-none"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({
  className,
  children,
  ...props
}: ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="data-[state=open]:animate-fade-in motion-reduce:animate-none"
      {...props}
    >
      <div className={cn('max-w-3xl pb-6 text-muted', className)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger }
