import { useCallback, useEffect, useRef, useState } from 'react'

import { Logo } from '@/components/brand/Logo'
import { MenuIcon } from '@/components/layout/MenuIcon'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { site } from '@/data/site'
import { useSectionLinkHandler, useSmoothScroll } from '@/hooks/useSmoothScroll'
import { cn } from '@/lib/cn'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

type Props = {
  className?: string
}

/** Delay before the first menu item enters, then the gap between items (ms). */
const ITEM_DELAY = 80
const ITEM_STAGGER = 40

/** Inline style that staggers the entrance of the item at `index`. */
const staggerStyle = (index: number) => ({
  animationDelay: `${ITEM_DELAY + index * ITEM_STAGGER}ms`,
})

/**
 * Full-screen mobile navigation on top of Radix Dialog (focus trap, Esc to
 * close, focus returns to the trigger).
 *
 * Motion is CSS (keyframes in global.css), because Radix waits for
 * `animationend` before unmounting: the panel fades and slides, the items
 * enter in a stagger and the icon morphs between two lines and an X. The
 * close button sits exactly where the trigger is, so the morph reads as one icon.
 */
export function MobileMenu({ className }: Props) {
  const [open, setOpen] = useState(false)
  const pendingSection = useRef<string | null>(null)
  const { scrollToSection, stop, start } = useSmoothScroll()

  // Radix locks page scroll while open; pause Lenis too so it doesn't fight the lock.
  // Resumes only on close: a `start()` on mount would cancel the intro's `stop()`.
  useEffect(() => {
    if (!open) return
    stop()
    return start
  }, [open, stop, start])

  // Scrolling must wait until the dialog is gone and the scroll lock is released.
  const handleSectionClick = useSectionLinkHandler(
    useCallback((sectionId: string) => {
      pendingSection.current = sectionId
      setOpen(false)
    }, []),
  )

  const handleCloseAutoFocus = () => {
    const sectionId = pendingSection.current
    if (!sectionId) return
    pendingSection.current = null
    scrollToSection(sectionId)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        aria-label="Abrir menu"
        className={cn(
          // -mr-3.5: the 44px hit area overhangs, so the icon lines end on the column edge.
          '-mr-3.5 inline-flex size-11 items-center justify-center rounded-md text-fg transition-colors hover:text-brand-light',
          className,
        )}
      >
        <MenuIcon open={open} />
      </DialogTrigger>

      <DialogContent
        aria-describedby={undefined}
        onCloseAutoFocus={handleCloseAutoFocus}
        showCloseButton={false}
        className="inset-0 top-0 left-0 flex h-dvh max-w-none translate-0 flex-col gap-0 rounded-none border-0 bg-bg p-0 data-[state=closed]:animate-menu-out data-[state=open]:animate-menu-in sm:max-w-none"
      >
        <DialogTitle className="sr-only">Menu</DialogTitle>

        {/* Mirrors the header row, so the close button lands on the trigger. */}
        <Container className="flex h-header items-center justify-between gap-6">
          <Logo />
          <DialogClose
            aria-label="Fechar menu"
            className="-mr-3.5 inline-flex size-11 items-center justify-center rounded-md text-fg transition-colors hover:text-brand-light"
          >
            <MenuIcon open animateIn />
          </DialogClose>
        </Container>

        <Container className="flex flex-1 flex-col justify-between pt-10 pb-10">
          <nav aria-label="Principal">
            <ul className="flex flex-col gap-6">
              {site.nav.map((item, index) => (
                <li
                  key={item.sectionId}
                  style={staggerStyle(index)}
                  className="animate-menu-item-in motion-reduce:animate-none"
                >
                  <a
                    href={`/#${item.sectionId}`}
                    onClick={(event) => handleSectionClick(event, item.sectionId)}
                    className="font-display text-4xl tracking-display text-fg transition-colors hover:text-brand-light"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <Button
            href={buildWhatsAppUrl(site.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            size="lg"
            style={staggerStyle(site.nav.length)}
            className="w-full animate-menu-item-in motion-reduce:animate-none"
          >
            Começar projeto
          </Button>
        </Container>
      </DialogContent>
    </Dialog>
  )
}
