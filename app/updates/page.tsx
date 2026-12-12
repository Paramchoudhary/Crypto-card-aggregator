import Link from 'next/link';
import { Rss } from 'lucide-react';
import { getCard } from '@/lib/data/cards';
import { graveyard } from '@/lib/data/graveyard';
import { updatesSorted } from '@/lib/data/updates';
import { formatDate } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';
import { UPDATE_KIND, updateAnchor } from '@/lib/updatesFeed';
import { cn } from '@/lib/cn';
import { Container, SectionHeading } from '@/components/site/Section';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { IssuerLogo } from '@/components/cards/IssuerLogo';
import { AlertsSignup } from '@/components/site/AlertsSignup';

export const metadata = pageMetadata({
  title: 'Crypto Card Updates: New Cards, Fee Changes and Closures',
  description: 'Every change to the crypto cards we track, newest first: new cards, cashback cuts, new fees, closures and corrections.',
  path: '/updates',
});

const KIND_STYLE = {
  new: 'bg-good/10 text-good ring-good/25',
  change: 'bg-accent/10 text-accent ring-accent/25',
  closure: 'bg-bad/10 text-bad ring-bad/25',
  site: 'bg-white/[0.06] text-zinc-300 ring-white/10',
} as const;

export default function UpdatesPage() {
  const byDate = updatesSorted.reduce<Record<string, typeof updatesSorted>>((acc, u) => {
    (acc[u.date] ??= []).push(u);
    return acc;
  }, {});

  return (
    <Container className="max-w-4xl pt-6 sm:pt-10">
      <Breadcrumbs items={[{ name: 'Updates', href: '/updates' }]} />
      <SectionHeading
        as="h1"
        className="mt-6"
        eyebrow="Changelog"
        title="What changed"
        description="New cards, cashback cuts, new fees, closures and our own corrections, newest first."
        action={
          <a
            href="/updates/feed.xml"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/[0.06] px-4 text-sm font-medium text-white ring-1 ring-inset ring-white/10 hover:bg-white/[0.1]"
          >
            <Rss className="size-4 text-accent" aria-hidden="true" /> RSS feed
          </a>
        }
      />

      <ol className="relative mt-12 border-l border-line pl-6 sm:pl-8">
        {Object.entries(byDate).map(([date, entries]) => (
          <li key={date} className="pb-12 last:pb-0">
            <span className="absolute -left-[5px] mt-1.5 size-2.5 rounded-full border-2 border-ink bg-accent" aria-hidden="true" />
            <time dateTime={date} className="font-mono text-xs uppercase tracking-wider text-muted">
              {formatDate(date)}
            </time>
            <div className="mt-4 space-y-4">
              {entries.map((u) => (
                <article key={updateAnchor(u)} id={updateAnchor(u)} className="scroll-mt-24 rounded-2xl border border-line bg-surface/60 p-5">
                  <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset', KIND_STYLE[u.kind])}>{UPDATE_KIND[u.kind]}</span>
                  <h2 className="mt-3 text-lg font-semibold text-white">{u.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">{u.body}</p>
                  {u.cardIds && u.cardIds.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {u.cardIds.map((id) => {
                        const card = getCard(id);
                        if (!card) return null;
                        return (
                          <li key={id}>
                            <Link
                              href={`/cards/${id}`}
                              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2/60 py-0.5 pl-0.5 pr-2.5 text-xs text-zinc-300 hover:border-accent/30 hover:text-white"
                            >
                              <IssuerLogo src={card.logo} name={card.issuer} className="size-5 rounded-full" />
                              {card.name}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-20">
        <AlertsSignup endpoint={site.newsletterEndpoint} closedCount={graveyard.length} />
      </div>
    </Container>
  );
}
