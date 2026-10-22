import { Logo } from '@/components/brand/Logo'
import { Container } from '@/components/ui/Container'
import { site, SOCIAL_LABELS, type SocialNetwork } from '@/data/site'

const NETWORKS = Object.keys(SOCIAL_LABELS) as SocialNetwork[]

/** Site footer: brand, contact, social links (only those with a URL) and legal. */
export function Footer() {
  const socialLinks = NETWORKS.flatMap((network) => {
    const url = site.social[network]
    return url ? [{ network, url, label: SOCIAL_LABELS[network] }] : []
  })

  return (
    <footer className="border-t border-border">
      <Container className="flex flex-col gap-10 py-14 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm space-y-4">
          <Logo />
          <p className="text-sm text-muted">{site.tagline}</p>
        </div>

        <div className="space-y-4 text-sm">
          <a
            href={`mailto:${site.email}`}
            className="text-fg transition-colors hover:text-brand-light"
          >
            {site.email}
          </a>
          {socialLinks.length > 0 && (
            <ul className="flex gap-5" aria-label="Redes sociais">
              {socialLinks.map(({ network, url, label }) => (
                <li key={network}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted transition-colors hover:text-brand-light"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>

      <Container className="flex flex-col gap-3 border-t border-border py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>{site.copyright}</p>
        <a href="/privacidade" className="transition-colors hover:text-brand-light">
          Política de Privacidade
        </a>
      </Container>
    </footer>
  )
}
