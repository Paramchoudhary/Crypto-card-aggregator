import { Suspense } from 'react';
import Link from 'next/link';
import { cards, getCard } from '@/lib/data/cards';
import { pairSlug, popularPairs } from '@/lib/compare';
import { pageMetadata } from '@/lib/seo';
import { Container, SectionHeading } from '@/components/site/Section';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { IssuerLogo } from '@/components/cards/IssuerLogo';
import { CompareClient } from '@/components/compare/CompareClient';

export const metadata = pageMetadata({
  title: 'Compare Crypto Cards Side by Side',
  description: `Put up to four crypto cards side by side: real yearly earnings, cashback, card and FX fees, custody, KYC and country availability across ${cards.length} cards.`,
  path: '/compare',
});

export default function ComparePage() {
  return (
    <Container className="pt-6 sm:pt-10">
      <Breadcrumbs items={[{ name: 'Compare', href: '/compare' }]} />
      <SectionHeading
        as="h1"
        className="mt-6"
        eyebrow="Compare"
        title="Compare crypto cards side by side"
        description="What each card would actually pay you in a year, next to every fee and restriction. The best value in each row is highlighted."
      />
      <div className="mt-10">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl border border-line bg-surface/60" />}>
          <CompareClient cards={cards} />
        </Suspense>
      </div>

      <section className="mt-20 border-t border-line pt-14">
        <SectionHeading eyebrow="Head to head" title="Popular comparisons" />
        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {popularPairs.map(([a, b]) => {
            const left = getCard(a)!;
            const right = getCard(b)!;
            return (
              <li key={pairSlug(a, b)}>
                <Link
                  href={`/compare/${pairSlug(a, b)}`}
                  className="group flex items-center gap-3 rounded-xl border border-line bg-surface/60 p-3 transition hover:border-accent/30 hover:bg-surface-2"
                >
                  <span className="flex -space-x-2">
                    <IssuerLogo src={left.logo} name={left.issuer} className="size-8 rounded-full ring-2 ring-surface" />
                    <IssuerLogo src={right.logo} name={right.issuer} className="size-8 rounded-full ring-2 ring-surface" />
                  </span>
                  <span className="min-w-0 truncate text-sm text-zinc-300 group-hover:text-white">
                    {left.name} <span className="text-muted">vs</span> {right.name}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </Container>
  );
}
