import Link from 'next/link';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { CryptoCard, UpdateEntry } from '@/lib/types';
import type { RatesSnapshot } from '@/lib/fx';
import { formatDate } from '@/lib/format';
import { Container } from '@/components/site/Section';
import { CardArt } from '@/components/cards/CardArt';
import { QuickCalc } from '@/components/calculator/QuickCalc';

interface Props {
  cards: CryptoCard[];
  showcase: CryptoCard[];
  rates: RatesSnapshot;
  latest?: UpdateEntry;
  lastReviewed: string;
  stats: { label: string; value: string }[];
}

export function Hero({ cards, showcase, rates, latest, lastReviewed, stats }: Props) {
  return (
    <section className="relative">
      <Container className="grid items-center gap-12 pb-16 pt-8 sm:pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-24 lg:pt-16">
        <div className="animate-fade-up">
          {latest && (
            <Link
              href="/updates"
              className="group inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-white/[0.03] py-1 pl-1 pr-3 text-xs text-zinc-300 transition hover:border-line-strong"
            >
              <span className="rounded-full bg-accent px-2 py-0.5 font-semibold text-accent-ink">New</span>
              <span className="truncate">{latest.title}</span>
              <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          )}
          <h1 className="mt-6 text-balance text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.035em] text-white sm:text-6xl lg:text-[4.1rem]">
            Find the crypto card that{' '}
            <span className="bg-linear-to-r from-accent via-[#e8ffa8] to-accent bg-clip-text text-transparent">actually pays you</span> the
            most.
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-lg leading-8 text-zinc-400">
            Compare {cards.length} live crypto cards by real cashback after caps and fees, availability in your country, custody and KYC.
            Every card re-checked on {formatDate(lastReviewed)}.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#cards"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-black transition hover:bg-zinc-200"
            >
              Browse all cards
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <Link
              href="/best-crypto-cards"
              className="inline-flex h-12 items-center rounded-xl px-6 text-sm font-medium text-zinc-200 ring-1 ring-inset ring-white/12 transition hover:bg-white/[0.06]"
            >
              Best cards in my country
            </Link>
          </div>
          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-6">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="text-xs text-muted">{s.label}</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold tracking-tight text-white">{s.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 inline-flex items-center gap-2 text-xs text-muted">
            <ShieldCheck className="size-4 text-accent" aria-hidden="true" />
            Independent. Rankings are never for sale; sponsored placements are always labeled.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          {showcase[0] && (
            <div className="pointer-events-none absolute -right-4 -top-6 hidden w-60 rotate-[9deg] sm:block lg:-right-2 lg:-top-10 lg:w-72" aria-hidden="true">
              <div className="animate-float-slow">
                <CardArt card={showcase[0]} />
              </div>
            </div>
          )}
          {showcase[1] && (
            <div className="pointer-events-none absolute -left-16 top-40 hidden w-56 -rotate-[11deg] xl:block" aria-hidden="true">
              <div className="animate-float">
                <CardArt card={showcase[1]} />
              </div>
            </div>
          )}
          <div className="relative z-10 sm:mt-24 lg:ml-12">
            <QuickCalc cards={cards} rates={rates} />
          </div>
        </div>
      </Container>
    </section>
  );
}
