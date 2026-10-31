import { Fragment, type ReactNode } from 'react'

import { PageShell } from '@/components/layout/PageShell'
import { Badge } from '@/components/ui/Badge'
import { Container } from '@/components/ui/Container'
import { privacy, type PrivacyBlock } from '@/data/privacy'
import { site } from '@/data/site'
import { formatLongDate } from '@/lib/format'

const LINK = 'text-brand-light underline underline-offset-4 hover:text-fg'

/** Replaces each `{email}` in the copy with the contact e-mail link. */
function withEmailLinks(text: string): ReactNode {
  return text.split('{email}').map((part, index) => (
    <Fragment key={index}>
      {index > 0 && (
        <a href={`mailto:${site.email}`} className={LINK}>
          {site.email}
        </a>
      )}
      {part}
    </Fragment>
  ))
}

function Block({ block }: { block: PrivacyBlock }) {
  if (block.kind === 'list') {
    return (
      <ul className="list-disc space-y-2 pl-5 marker:text-muted">
        {block.items.map((item) => (
          <li key={item}>{withEmailLinks(item)}</li>
        ))}
      </ul>
    )
  }
  return <p>{withEmailLinks(block.text)}</p>
}

/** /privacidade: LGPD policy in a reading column (content in `data/privacy.ts`). */
export function PrivacyPage() {
  const hasReview = privacy.sections.some((section) => section.underReview)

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
              Atualizada em{' '}
              <time dateTime={privacy.updatedAt}>{formatLongDate(privacy.updatedAt)}</time>
            </p>
            {hasReview && (
              <p className="rounded-md border border-border bg-surface p-4 text-sm text-muted">
                {privacy.reviewNotice}
              </p>
            )}
          </header>

          {privacy.sections.map((section) => (
            <section
              key={section.id}
              aria-labelledby={section.id}
              className="space-y-4 border-t border-border pt-10 leading-relaxed text-pretty text-muted"
            >
              <div className="flex flex-wrap items-center gap-3">
                <h2
                  id={section.id}
                  className="font-display text-2xl font-medium tracking-display text-fg"
                >
                  {section.title}
                </h2>
                {section.underReview && <Badge variant="brand">{privacy.reviewLabel}</Badge>}
              </div>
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
