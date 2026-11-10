import { Fragment, type ReactNode } from 'react'

import { PageShell } from '@/components/layout/PageShell'
import { Container } from '@/components/ui/Container'
import { privacy, type PrivacyBlock } from '@/data/privacy'
import { site } from '@/data/site'
import { formatLongDate } from '@/lib/format'

const LINK = 'text-brand-light underline underline-offset-4 hover:text-fg'

/** Matches `{email}` and `{<key>}` placeholders; the capture group keeps the key in `split`. */
const TOKEN = /\{(\w+)\}/

/**
 * Replaces each `{email}` with the contact e-mail link and each `{<key>}` with
 * the matching `privacy.links` entry. An unknown key throws, so a typo fails
 * the prerender instead of shipping a literal `{key}` on the page.
 */
function withLinks(text: string): ReactNode {
  return text.split(TOKEN).map((part, index) => {
    // split() with a capture group alternates text (even) and keys (odd).
    if (index % 2 === 0) return <Fragment key={index}>{part}</Fragment>
    if (part === 'email') {
      return (
        <a key={index} href={`mailto:${site.email}`} className={LINK}>
          {site.email}
        </a>
      )
    }
    const link = privacy.links[part]
    if (!link) throw new Error(`privacy: unknown placeholder {${part}}`)
    return (
      <a key={index} href={link.href} className={LINK}>
        {link.label}
      </a>
    )
  })
}

function Block({ block }: { block: PrivacyBlock }) {
  if (block.kind === 'list') {
    return (
      <ul className="list-disc space-y-2 pl-5 marker:text-muted">
        {block.items.map((item) => (
          <li key={item}>{withLinks(item)}</li>
        ))}
      </ul>
    )
  }
  return <p>{withLinks(block.text)}</p>
}

/** /privacidade: LGPD policy in a reading column (content in `data/privacy.ts`). */
export function PrivacyPage() {
  return (
    <PageShell>
      <Container className="pt-[calc(var(--spacing-header)+4rem)] pb-24 sm:pb-32">
        <article className="mx-auto max-w-[58ch] space-y-12">
          <header className="space-y-6">
            <h1 className="font-display text-4xl font-medium tracking-display text-balance sm:text-5xl">
              {privacy.title}
            </h1>
            <p className="text-lg text-pretty text-muted">{privacy.intro}</p>
            <p className="text-sm text-muted">
              {privacy.updatedLabel}{' '}
              <time dateTime={privacy.updatedAt}>{formatLongDate(privacy.updatedAt)}</time>
            </p>
          </header>

          {privacy.sections.map((section) => (
            <section
              key={section.id}
              aria-labelledby={section.id}
              className="space-y-4 border-t border-border pt-10 leading-relaxed text-pretty text-muted"
            >
              <h2
                id={section.id}
                className="font-display text-2xl font-medium tracking-display text-fg"
              >
                {section.title}
              </h2>
              {section.blocks.map((block, index) => (
                <Block key={index} block={block} />
              ))}
            </section>
          ))}
        </article>
      </Container>
    </PageShell>
  )
}
