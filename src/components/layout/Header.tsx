import { Logo } from '@/components/brand/Logo'
import { MobileMenu } from '@/components/layout/MobileMenu'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { site } from '@/data/site'
import { useScrolled } from '@/hooks/useScrolled'
import { useSectionLinkHandler } from '@/hooks/useSmoothScroll'
import { cn } from '@/lib/cn'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

/** Fixed site header. Gains a translucent, blurred background once the page scrolls. */
export function Header() {
  const scrolled = useScrolled()
  const handleSectionClick = useSectionLinkHandler()

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 h-header border-b transition-colors duration-300',
        scrolled ? 'border-border bg-surface/80 backdrop-blur-md' : 'border-transparent',
      )}
    >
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
