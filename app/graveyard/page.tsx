import Link from 'next/link';
import { ArrowUpRight, ShieldAlert } from 'lucide-react';
import type { GraveyardEntry } from '@/lib/types';
import { closingSoon, graveyard, graveyardSorted } from '@/lib/data/graveyard';
import { formatDate } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';
import { cn } from '@/lib/cn';
import { Container, SectionHeading } from '@/components/site/Section';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { AlertsSignup } from '@/components/site/AlertsSignup';

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: 'Crypto Card Graveyard: Every Card That Shut Down or Paused',
  description: `${graveyard.length} crypto cards that closed, paused sign-ups or were suspended, with dates and reasons. Check before you move money onto a new card.`,
  path: '/graveyard',
});

const STATUS: Record<GraveyardEntry['status'], { label: string; className: string }> = {
  closing: { label: 'Closing', className: 'bg-bad/15 text-bad ring-bad/30' },
  closed: { label: 'Closed', className: 'bg-white/[0.06] text-zinc-300 ring-white/10' },
  suspended: { label: 'Suspended', className: 'bg-warn/10 text-warn ring-warn/25' },
  paused: { label: 'Sign-ups paused', className: 'bg-warn/10 text-warn ring-warn/25' },
};

const LESSONS = [
  {
    title: 'Keep only what you plan to spend',
    body: 'Custodial cards hold your money. When a programme closes, withdrawals can be rushed or frozen, so top up as you go rather than parking savings on a card.',
  },
  {
    title: 'Check who actually issues the card',
    body: 'The brand on the card is rarely the bank behind it. Cards issued through a single programme manager often close together when that partner exits.',
  },
  {
    title: 'Be wary of rewards that look too good',
    body: 'Very high cashback paid in a new token is usually a marketing cost. When the budget runs out, rates get cut or the card disappears.',
  },
];

function daysUntil(iso: string) {
  return Math.ceil((new Date(`${iso}T23:59:00Z`).getTime() - Date.now()) / 86_400_000);
}

export default function GraveyardPage() {
  const thisYear = new Date().getUTCFullYear();
  const recent = graveyard.filter((g) => g.date.startsWith(String(thisYear))).length;
  const past = graveyardSorted.filter((g) => g.status !== 'closing');
  const byYear = past.reduce<Record<string, GraveyardEntry[]>>((acc, g) => {
    (acc[g.date.slice(0, 4)] ??= []).push(g);
    return acc;
  }, {});
  const years = Object.keys(byYear).sort((a, b) => b.localeCompare(a));

  return (
    <Container className="pt-6 sm:pt-10">
      <Breadcrumbs items={[{ name: 'Graveyard', href: '/graveyard' }]} />
      <SectionHeading
        as="h1"
        className="mt-6"
        eyebrow="Card graveyard"
        title={`${graveyard.length} crypto cards that closed, paused or were suspended`}
        description={`${recent} of them in ${thisYear} alone. Crypto card programmes shut down more often than banks, sometimes with only days of notice. Check this list before you move money onto a new card.`}
      />

      {closingSoon.length > 0 && (
        <section className="mt-12" aria-labelledby="closing-soon">
          <h2 id="closing-soon" className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-bad">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-bad opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-bad" />
            </span>
            Closing soon
          </h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {closingSoon.map((g) => {
              const days = daysUntil(g.date);
              return (
                <li key={g.name} className="rounded-2xl border border-bad/25 bg-bad/[0.05] p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-white">{g.name}</p>
                      <p className="text-sm text-muted">{g.issuer}</p>
                    </div>
                    <p className="shrink-0 text-right">
                      <span className="block font-mono text-2xl font-semibold text-bad">{days > 0 ? days : 0}</span>
                      <span className="text-xs text-muted">{days === 1 ? 'day left' : 'days left'}</span>
                    </p>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-zinc-300">{g.reason}</p>
                  <p className="mt-3 text-xs text-muted">Final date: {formatDate(g.date)}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-12">
          {years.map((year) => (
            <section key={year} aria-labelledby={`year-${year}`}>
              <h2 id={`year-${year}`} className="flex items-baseline gap-3 border-b border-line pb-3">
                <span className="font-mono text-2xl font-semibold text-white">{year}</span>
                <span className="text-sm text-muted">{byYear[year].length} cards</span>
              </h2>
              <ol className="divide-y divide-line">
                {byYear[year].map((g) => (
                  <li key={`${g.name}-${g.date}`} className="grid gap-2 py-5 sm:grid-cols-[7.5rem_1fr] sm:gap-6">
                    <time dateTime={g.date} className="font-mono text-xs text-muted sm:pt-1">
                      {formatDate(g.date, 'short')}
                    </time>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-white">{g.name}</h3>
                        <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset', STATUS[g.status].className)}>
                          {STATUS[g.status].label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">{g.issuer}</p>
                      <p className="mt-2 text-sm leading-6 text-zinc-400">{g.reason}</p>
                      {g.source && (
                        <a
                          href={g.source}
                          target="_blank"
                          rel="nofollow noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300"
                        >
                          Source <ArrowUpRight className="size-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-surface/60 p-5">
            <p className="flex items-center gap-2 font-semibold text-white">
              <ShieldAlert className="size-4 text-accent" aria-hidden="true" /> How to protect yourself
            </p>
            <ul className="mt-4 space-y-4">
              {LESSONS.map((l) => (
                <li key={l.title}>
                  <p className="text-sm font-medium text-zinc-200">{l.title}</p>
                  <p className="mt-1 text-sm leading-6 text-muted">{l.body}</p>
                </li>
              ))}
            </ul>
          </div>
          <Link
            href="/cards"
            className="flex items-center justify-between rounded-2xl border border-line bg-surface/60 p-5 text-sm font-medium text-white transition hover:border-accent/30"
          >
            See cards that are still live <ArrowUpRight className="size-4 text-accent" aria-hidden="true" />
          </Link>
        </aside>
      </div>

      <div className="mt-20">
        <AlertsSignup endpoint={site.newsletterEndpoint} closedCount={graveyard.length} />
      </div>
    </Container>
  );
}
