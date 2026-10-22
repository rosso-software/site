import { useCallback, useEffect, useRef, useState } from 'react'

import { Logo } from '@/components/brand/Logo'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { site } from '@/data/site'
import { useSectionLinkHandler, useSmoothScroll } from '@/hooks/useSmoothScroll'
import { cn } from '@/lib/cn'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

type Props = {
  className?: string
}

/**
 * Full-screen mobile navigation on top of Radix Dialog (focus trap, Esc to
 * close, focus returns to the trigger).
 */
export function MobileMenu({ className }: Props) {
  const [open, setOpen] = useState(false)
  const pendingSection = useRef<string | null>(null)
  const { scrollToSection, stop, start } = useSmoothScroll()

  // Radix locks page scroll while open; pause Lenis too so it doesn't fight the lock.
  useEffect(() => {
    if (open) stop()
    else start()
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
          'inline-flex size-10 items-center justify-center rounded-md text-fg transition-colors hover:text-brand-light',
          className,
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
        >
          <path d="M4 8h16M4 16h16" />
        </svg>
      </DialogTrigger>

      <DialogContent
        aria-describedby={undefined}
        onCloseAutoFocus={handleCloseAutoFocus}
        className="inset-0 top-0 left-0 flex h-dvh max-w-none translate-0 flex-col gap-0 rounded-none border-0 bg-bg p-0 data-[state=closed]:animate-menu-out data-[state=open]:animate-menu-in sm:max-w-none [&>[data-slot=dialog-close]]:top-4 [&>[data-slot=dialog-close]]:right-5"
      >
        <DialogTitle className="sr-only">Menu</DialogTitle>

        <Container className="flex h-header items-center">
          <Logo />
        </Container>

        <Container className="flex flex-1 flex-col justify-between pt-10 pb-10">
          <nav aria-label="Principal">
            <ul className="flex flex-col gap-6">
              {site.nav.map((item) => (
                <li key={item.sectionId}>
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
            className="w-full"
          >
            Começar projeto
          </Button>
        </Container>
      </DialogContent>
    </Dialog>
  )
}
