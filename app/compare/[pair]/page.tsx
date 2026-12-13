import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { Check } from 'lucide-react';
import type { CryptoCard } from '@/lib/types';
import { getCard, LAST_REVIEWED } from '@/lib/data/cards';
import { countries } from '@/lib/data/countries';
import { availabilityIn } from '@/lib/availability';
import { canonicalPairSlug, pairSlug, pairsFor, parsePair, popularPairs, sharedCountries } from '@/lib/compare';
import { feeShort, fxLabel, hasNoAnnualFee } from '@/lib/derive';
import { formatMoney, formatPct } from '@/lib/format';
import { monthYear, pageMetadata } from '@/lib/seo';
import { Container } from '@/components/site/Section';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { Faq } from '@/components/site/Faq';
import { CardArt } from '@/components/cards/CardArt';
import { GetCardButton } from '@/components/cards/GetCardButton';
import { IssuerLogo } from '@/components/cards/IssuerLogo';
import { COMPARE_SPENDS, CompareTable, netAt } from '@/components/compare/CompareTable';

export const revalidate = 86400;

const popular = new Set(popularPairs.map(([a, b]) => pairSlug(a, b)));

export function generateStaticParams() {
  return popularPairs.map(([a, b]) => ({ pair: pairSlug(a, b) }));
}

async function resolve(params: Promise<{ pair: string }>) {
  const { pair } = await params;
  const cards = parsePair(pair);
  if (!cards) notFound();
  const canonical = canonicalPairSlug(cards[0].id, cards[1].id);
  if (canonical !== pair) permanentRedirect(`/compare/${canonical}`);
  return { pair, a: cards[0], b: cards[1] };
}

export async function generateMetadata({ params }: { params: Promise<{ pair: string }> }): Promise<Metadata> {
  const { pair, a, b } = await resolve(params);
  return pageMetadata({
    title: `${a.name} vs ${b.name} (${monthYear(LAST_REVIEWED)}): Fees, Cashback & Which to Pick`,
    description: `${a.name} or ${b.name}? Yearly earnings at three spend levels, cashback, card and FX fees, custody, KYC and the countries where each card works.`,
    path: `/compare/${pair}`,
    noindex: !popular.has(pair),
  });
}

const coverage = (card: CryptoCard) => countries.filter((c) => availabilityIn(card, c) !== 'unavailable').length;
const stableAssets = new Set(['stablecoin', 'bitcoin', 'fiat']);

function reasonsToChoose(card: CryptoCard, other: CryptoCard): string[] {
  const reasons: string[] = [];
  const low = [netAt(card, 500), netAt(other, 500)];
  const high = [netAt(card, 5000), netAt(other, 5000)];
  if (low[0] != null && (low[1] == null || low[0] > low[1] + 5))
    reasons.push(`You spend a few hundred dollars a month: it ${low[0] > 0 ? 'earns more' : 'costs less'} at $500`);
  if (high[0] != null && (high[1] == null || high[0] > high[1] + 5))
    reasons.push(`You spend a lot: it ${high[0] > 0 ? 'earns more' : 'costs less'} at $5,000 a month`);
  if (card.fxFeePct != null && (other.fxFeePct == null || card.fxFeePct < other.fxFeePct))
    reasons.push(`You pay in foreign currencies: ${fxLabel(card)} FX fee vs ${fxLabel(other)}`);
  if ((card.spendFeePct ?? 0) < (other.spendFeePct ?? 0)) reasons.push(`You want to avoid the ${formatPct(other.spendFeePct!)} fee on every purchase`);
  if (hasNoAnnualFee(card) && !hasNoAnnualFee(other)) reasons.push('You want a card with no annual fee');
  if (card.custody === 'Self-Custody' && other.custody !== 'Self-Custody') reasons.push('You want to keep your crypto in your own wallet');
  if (card.kyc !== 'Required' && other.kyc === 'Required') reasons.push('You want lighter identity checks');
  if (card.availability.india === 'yes' && other.availability.india !== 'yes') reasons.push('You live in India');
  if ((card.type === 'Credit' || card.type === 'Secured Credit') && other.type !== 'Credit' && other.type !== 'Secured Credit')
    reasons.push('You want a credit card that can build credit history');
  if (card.rewards && other.rewards && stableAssets.has(card.rewards.assetType) && !stableAssets.has(other.rewards.assetType))
    reasons.push(`You prefer rewards in ${card.rewards.asset} over a volatile token`);
  if (card.metal && !other.metal) reasons.push('You want a metal card');
  if (coverage(card) > coverage(other) + 5) reasons.push('You travel or move a lot: it works in more countries');
  if (!card.virtualOnly && other.virtualOnly) reasons.push('You need a physical card for ATMs and in-store payments');
  return reasons.slice(0, 5);
}

function verdict(a: CryptoCard, b: CryptoCard) {
  const na = netAt(a, 1500);
  const nb = netAt(b, 1500);
  if (na == null && nb == null) return 'Neither card pays a fixed cashback rate, so the choice comes down to fees and where you live.';
  if (na == null || nb == null) {
    const [win, lose] = na == null ? [b, a] : [a, b];
    return `At $1,500 a month of spending in US dollars, only the ${win.name} pays rewards we can model (${formatMoney((na ?? nb)!, 'USD', 0)} a year after fees). The ${lose.name} competes on other features.`;
  }
  if (Math.abs(na - nb) < 10) return `At $1,500 a month of spending in US dollars, both cards net about the same (${formatMoney(na, 'USD', 0)} vs ${formatMoney(nb, 'USD', 0)} a year).`;
  const [win, lose, nw, nl] = na > nb ? [a, b, na, nb] : [b, a, nb, na];
  return `At $1,500 a month of spending in US dollars, the ${win.name} comes out ${formatMoney(nw - nl, 'USD', 0)} a year ahead of the ${lose.name} (${formatMoney(nw, 'USD', 0)} vs ${formatMoney(nl, 'USD', 0)} after fees).`;
}

const indiaText = (card: CryptoCard) =>
  card.availability.india === 'yes' ? 'available' : card.availability.india === 'no' ? 'not available' : 'not confirmed';

export default async function PairPage({ params }: { params: Promise<{ pair: string }> }) {
  const { pair, a, b } = await resolve(params);
  const shared = sharedCountries(a, b);
  const summary = verdict(a, b);
  const choose = [
    { card: a, reasons: reasonsToChoose(a, b) },
    { card: b, reasons: reasonsToChoose(b, a) },
  ];
  const earnings = COMPARE_SPENDS.map((spend) => ({ spend, a: netAt(a, spend), b: netAt(b, spend) }));
  const maxAbs = Math.max(1, ...earnings.flatMap((e) => [Math.abs(e.a ?? 0), Math.abs(e.b ?? 0)]));
  const related = [...pairsFor(a.id), ...pairsFor(b.id)].filter(([x, y]) => pairSlug(x, y) !== pair).slice(0, 8);

  const faqs = [
    { q: `Which is better, the ${a.name} or the ${b.name}?`, a: `${summary} ${shared.length ? `Both work in ${shared.length} of the ${countries.length} countries we track.` : 'They are not available in any of the same countries.'}` },
    {
      q: `Which has lower fees, ${a.name} or ${b.name}?`,
      a: `${a.name}: ${feeShort(a)} card fees, ${fxLabel(a)} FX fee${a.spendFeePct ? `, ${formatPct(a.spendFeePct)} on every purchase` : ''}. ${b.name}: ${feeShort(b)} card fees, ${fxLabel(b)} FX fee${b.spendFeePct ? `, ${formatPct(b.spendFeePct)} on every purchase` : ''}.`,
    },
    { q: `Are the ${a.name} and ${b.name} available in India?`, a: `The ${a.name} is ${indiaText(a)} in India and the ${b.name} is ${indiaText(b)}.` },
    {
      q: `Which is self-custodial?`,
      a:
        a.custody === b.custody
          ? `Both are ${a.custody === 'Self-Custody' ? 'self-custodial: you keep control of your funds until you pay' : 'custodial: the company holds your funds'}.`
          : `The ${a.custody === 'Self-Custody' ? a.name : b.name} is self-custodial. The ${a.custody === 'Self-Custody' ? b.name : a.name} is custodial, so the company holds your funds.`,
    },
  ];

  return (
    <>
      <Container className="pt-6 sm:pt-10">
        <Breadcrumbs
          items={[
            { name: 'Compare', href: '/compare' },
            { name: `${a.name} vs ${b.name}`, href: `/compare/${pair}` },
          ]}
        />
        <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">Head to head · {monthYear(LAST_REVIEWED)}</p>
        <h1 className="mt-3 max-w-4xl text-balance text-3xl font-semibold tracking-tight text-white sm:text-5xl">
          {a.name} vs {b.name}
        </h1>
        <p className="mt-5 max-w-3xl text-pretty text-lg leading-8 text-zinc-300">{summary}</p>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {[a, b].map((card) => (
            <div key={card.id} className="flex items-center gap-4 rounded-3xl border border-line bg-surface/60 p-4 sm:gap-5 sm:p-5">
              <Link href={`/cards/${card.id}`} className="w-28 shrink-0 sm:w-48">
                <CardArt card={card} />
              </Link>
              <div className="min-w-0">
                <Link href={`/cards/${card.id}`} className="text-lg font-semibold text-white decoration-white/30 underline-offset-4 hover:underline">
                  {card.name}
                </Link>
                <p className="mt-1 text-sm text-muted">{card.cashbackMax ? `Up to ${formatPct(card.cashbackMax)} back` : 'No cashback'} · {feeShort(card)} · {fxLabel(card)} FX</p>
                <GetCardButton cardId={card.id} cardName={card.name} placement="pair_page_hero" size="sm" className="mt-4" />
              </div>
            </div>
          ))}
        </div>
      </Container>

      <Container className="mt-14 max-w-5xl">
        <section className="border-t border-line py-10">
          <h2 className="text-xl font-semibold tracking-tight text-white">Yearly earnings after fees</h2>
          <p className="mt-2 text-sm text-muted">Spending in US dollars, using the best plan you can join without staking or invites.</p>
          <div className="mt-6 space-y-6">
            {earnings.map((row) => (
              <div key={row.spend}>
                <p className="text-sm font-medium text-zinc-300">{formatMoney(row.spend, 'USD', 0)} a month</p>
                <div className="mt-2 space-y-2">
                  {[
                    { card: a, value: row.a },
                    { card: b, value: row.b },
                  ].map(({ card, value }) => (
                    <div key={card.id} className="grid grid-cols-[2rem_1fr_5.5rem] items-center gap-3">
                      <IssuerLogo src={card.logo} name={card.issuer} className="size-7 rounded-full" />
                      <div className="h-7 overflow-hidden rounded-lg bg-white/[0.04]">
                        <div
                          className={value != null && value < 0 ? 'h-full rounded-lg bg-bad/60' : 'h-full rounded-lg bg-accent/55'}
                          style={{ width: `${Math.max(2, (Math.abs(value ?? 0) / maxAbs) * 100)}%` }}
                        />
                      </div>
                      <span className={`text-right font-mono text-sm ${value != null && value < 0 ? 'text-bad' : 'text-white'}`}>
                        {value == null ? '—' : formatMoney(value, 'USD', 0)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-5 border-t border-line py-10 md:grid-cols-2">
          {choose.map(({ card, reasons }) => (
            <div key={card.id} className="rounded-2xl border border-line bg-surface/50 p-5">
              <h2 className="font-semibold text-white">Choose the {card.name} if…</h2>
              {reasons.length ? (
                <ul className="mt-4 space-y-2.5">
                  {reasons.map((r) => (
                    <li key={r} className="flex gap-2.5 text-sm leading-6 text-zinc-300">
                      <Check className="mt-1 size-4 shrink-0 text-good" aria-hidden="true" />
                      {r}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm leading-6 text-muted">It has no clear advantage over the other card on fees, rewards or access.</p>
              )}
            </div>
          ))}
        </section>

        <section className="border-t border-line py-10">
          <h2 className="text-xl font-semibold tracking-tight text-white">Full comparison</h2>
          <div className="mt-6">
            <CompareTable cards={[a, b]} placement="pair_page_table" />
          </div>
        </section>

        <section className="border-t border-line py-10">
          <h2 className="text-xl font-semibold tracking-tight text-white">Questions people ask</h2>
          <div className="mt-6">
            <Faq items={faqs} />
          </div>
        </section>

        {related.length > 0 && (
          <section className="border-t border-line py-10">
            <h2 className="text-sm font-semibold text-white">More comparisons</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {related.map(([x, y]) => (
                <li key={pairSlug(x, y)}>
                  <Link
                    href={`/compare/${pairSlug(x, y)}`}
                    className="inline-flex rounded-full border border-line bg-surface/60 px-3.5 py-1.5 text-sm text-zinc-300 hover:border-accent/30 hover:text-white"
                  >
                    {getCard(x)!.name} vs {getCard(y)!.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Container>
    </>
  );
}
