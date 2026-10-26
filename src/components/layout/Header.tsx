import { Logo } from '@/components/brand/Logo'
import { MobileMenu } from '@/components/layout/MobileMenu'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { site } from '@/data/site'
import { useScrolled } from '@/hooks/useScrolled'
import { useSectionLinkHandler } from '@/hooks/useSmoothScroll'
import { cn } from '@/lib/cn'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

/**
 * Fixed site header. Once the page scrolls, a translucent, blurred background
 * fades in. It is a separate layer so only its `opacity` animates.
 */
export function Header() {
  const scrolled = useScrolled()
  const handleSectionClick = useSectionLinkHandler()

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-header">
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 -z-10 border-b border-border bg-surface/80 backdrop-blur-md transition-opacity duration-300 motion-reduce:transition-none',
          scrolled ? 'opacity-100' : 'opacity-0',
        )}
      />
      <Container className="flex h-full items-center justify-between gap-6">
        <Logo />

        <nav aria-label="Principal" className="hidden md:block">
          <ul className="flex items-center gap-8">
            {site.nav.map((item) => (
              <li key={item.sectionId}>
                <a
                  href={`/#${item.sectionId}`}
                  onClick={(event) => handleSectionClick(event, item.sectionId)}
                  className="text-sm text-muted transition-colors hover:text-fg"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            href={buildWhatsAppUrl(site.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex"
          >
            Começar projeto
          </Button>
          <MobileMenu className="md:hidden" />
        </div>
      </Container>
    </header>
  )
}
