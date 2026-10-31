import { Logo } from '@/components/brand/Logo'
import { Container } from '@/components/ui/Container'
import { site, SOCIAL_LABELS, type SocialNetwork } from '@/data/site'

const NETWORKS = Object.keys(SOCIAL_LABELS) as SocialNetwork[]

/** Footer links get a 44px touch target without changing how they look. */
const LINK = 'inline-flex min-h-11 items-center transition-colors hover:text-brand-light'

/** Site footer: brand, contact, social links (only those with a URL) and legal. */
export function Footer() {
  const socialLinks = NETWORKS.flatMap((network) => {
    const url = site.social[network]
    return url ? [{ network, url, label: SOCIAL_LABELS[network] }] : []
  })

  return (
    <footer className="border-t border-border">
      {/* Tighter on phones: the 44px links already add their own air around the text. */}
      <Container className="flex flex-col gap-4 pt-12 pb-8 md:flex-row md:items-start md:justify-between md:gap-10 md:py-14">
        <div className="max-w-sm space-y-4">
          <Logo />
          <p className="text-sm text-pretty text-muted">{site.tagline}</p>
        </div>

        {/* max-md:-mt-3 cancels the link's own top air (44px target, 20px of text) on phones. */}
        <div className="text-sm max-md:-mt-3">
          <a href={`mailto:${site.email}`} className={`${LINK} text-fg`}>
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
                    className={`${LINK} text-muted`}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>

      {/* The hairline sits on an inner box, so it spans the column and not the side padding. */}
      <Container>
        <div className="flex flex-col gap-1 border-t border-border py-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{site.copyright}</p>
          <a href="/privacidade" className={LINK}>
            Política de Privacidade
          </a>
        </div>
      </Container>
    </footer>
  )
}
