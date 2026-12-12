import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, BadgeCheck, CircleAlert, CircleCheck, CircleDashed, Minus, Plus, ShieldCheck } from 'lucide-react';
import { cards, getCard, LAST_REVIEWED } from '@/lib/data/cards';
import { featuredCountries } from '@/lib/data/countries';
import { availabilityIn } from '@/lib/availability';
import { cardFaqs, cons, custodyLabel, feeShort, fxLabel, kycLabel, pros } from '@/lib/derive';
import { DEFAULT_CALC, evaluateCard } from '@/lib/rewards';
import { pairSlug, pairsFor, sharedCountries } from '@/lib/compare';
import { hasReferral } from '@/lib/referrals';
import { getRates } from '@/lib/fx';
import { formatDate, formatPct } from '@/lib/format';
import { monthYear, pageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';
import { Container } from '@/components/site/Section';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { Faq } from '@/components/site/Faq';
import { JsonLd } from '@/components/site/JsonLd';
import { CardArt } from '@/components/cards/CardArt';
import { TiltCard } from '@/components/cards/TiltCard';
import { GetCardButton } from '@/components/cards/GetCardButton';
import { PickBadge, StatusBadge } from '@/components/cards/Badges';
import { CardTile } from '@/components/cards/CardTile';
import { CompareToggle } from '@/components/compare/CompareToggle';
import { EarningsEstimator } from '@/components/cards/EarningsEstimator';

export const dynamicParams = false;
export const revalidate = 86400;

export function generateStaticParams() {
  return cards.map((card) => ({ slug: card.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const card = getCard(slug);
  if (!card) return {};
  const headline = card.cashbackMax ? `up to ${formatPct(card.cashbackMax)} back` : 'fees and limits';
  return pageMetadata({
    title: `${card.name} Review (${monthYear(LAST_REVIEWED)}): ${headline}, fees & countries`,
    description: `${card.verdict ?? card.rewardSummary} Annual fee: ${feeShort(card)}. FX fee: ${fxLabel(card)}. Verified ${formatDate(card.lastVerified)}.`.slice(0, 300),
    path: `/cards/${card.id}`,
  });
}

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line py-10">
      <h2 className="text-xl font-semibold tracking-tight text-white">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function FactRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="grid gap-1 py-3.5 sm:grid-cols-[13rem_1fr] sm:gap-6">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-sm leading-6 text-zinc-200">{value}</dd>
    </div>
  );
}

export default async function CardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const card = getCard(slug);
  if (!card) notFound();

  const rates = await getRates();
  const prosList = pros(card);
  const consList = cons(card);
  const faqs = cardFaqs(card);
  const available = featuredCountries.map((c) => ({ country: c, level: availabilityIn(card, c) }));
  const yes = available.filter((a) => a.level !== 'unavailable');
  const no = available.filter((a) => a.level === 'unavailable');
  const value = (id: string) => evaluateCard(getCard(id)!, DEFAULT_CALC)?.netAnnualUsd ?? -1e9;
  const alternatives = cards
    .filter((c) => c.id !== card.id && sharedCountries(card, c).length >= 3)
    .sort((a, b) => value(b.id) - value(a.id))
    .slice(0, 3);
  const comparisons = pairsFor(card.id).slice(0, 8);
  const referral = hasReferral(card.id);

  const stats = [
    { label: 'Cashback', value: card.cashbackMax ? `Up to ${formatPct(card.cashbackMax)}` : 'None', highlight: Boolean(card.cashbackMax) },
    { label: 'Card fees', value: feeShort(card) },
    { label: 'FX fee', value: fxLabel(card) },
    { label: card.spendFeePct ? 'Per purchase' : 'Network', value: card.spendFeePct ? formatPct(card.spendFeePct) : card.network },
    { label: 'Custody', value: custodyLabel(card) },
    { label: 'KYC', value: kycLabel(card) },
  ];

  return (
    <>
      <Container className="pt-6 sm:pt-10">
        <Breadcrumbs items={[{ name: 'All cards', href: '/cards' }, { name: card.name, href: `/cards/${card.id}` }]} />

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {card.editorsPick && <PickBadge label={card.editorsPick.label} />}
              <StatusBadge card={card} />
              <span className="inline-flex items-center gap-1 text-xs text-muted">
                <BadgeCheck className="size-3.5 text-good" aria-hidden="true" /> Verified {formatDate(card.lastVerified)}
              </span>
            </div>
            <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl">{card.name}</h1>
            <p className="mt-2 text-sm text-muted">
              {card.type} {card.network} · {card.issuer}
              {card.issuedBy && !/^not disclosed/i.test(card.issuedBy) ? ` · Issued by ${card.issuedBy}` : ''}
            </p>
            {card.verdict && <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-zinc-300">{card.verdict}</p>}

            <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
              {stats.map((s) => (
                <div key={s.label} className="bg-surface px-4 py-3.5">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-muted">{s.label}</dt>
                  <dd className={`mt-1 truncate font-mono text-base font-semibold ${s.highlight ? 'text-accent' : 'text-white'}`}>{s.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <GetCardButton cardId={card.id} cardName={card.name} placement="card_page_hero" size="lg">
                Get the {card.name}
              </GetCardButton>
              <CompareToggle id={card.id} name={card.name} withLabel className="h-12 px-5" />
            </div>
            <p className="mt-3 text-xs text-muted">
              {referral
                ? 'Affiliate link: we may earn a commission if you sign up, at no cost to you. It never changes our ranking.'
                : 'Goes to the official site. We earn nothing from this card.'}
            </p>
          </div>

          <aside className="space-y-5">
            <TiltCard className="mx-auto max-w-[400px]">
              <CardArt card={card} />
            </TiltCard>
            <div className="rounded-2xl border border-line bg-surface/70 p-5">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">Where it works</p>
              <p className="mt-2 text-sm leading-6 text-zinc-300">{card.regionsText}</p>
              <p className="mt-3 text-sm">
                <span className="text-muted">India: </span>
                <span className={card.availability.india === 'yes' ? 'text-good' : card.availability.india === 'no' ? 'text-zinc-400' : 'text-warn'}>
                  {card.availability.india === 'yes' ? 'Available' : card.availability.india === 'no' ? 'Not available' : 'Not confirmed'}
                </span>
              </p>
              <a href="#availability" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
                Check your country <ArrowRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </aside>
        </div>

        {card.statusNote && (
          <div className="mt-10 flex gap-3 rounded-2xl border border-warn/25 bg-warn/[0.06] p-4 text-sm leading-6 text-zinc-200">
            <CircleAlert className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden="true" />
            <p>
              <span className="font-semibold text-warn">Heads-up: </span>
              {card.statusNote}
            </p>
          </div>
        )}
      </Container>

      <Container className="mt-10 max-w-5xl">
        <Section id="earnings" title={`How much the ${card.name} pays you`}>
          <EarningsEstimator card={card} rates={rates.rates} />
        </Section>

        <Section title="Pros and cons">
          <div className="grid gap-4 md:grid-cols-2">
            <ul className="space-y-3 rounded-2xl border border-good/15 bg-good/[0.03] p-5">
              {prosList.map((p) => (
                <li key={p} className="flex gap-3 text-sm leading-6 text-zinc-200">
                  <Plus className="mt-1 size-4 shrink-0 text-good" aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>
            <ul className="space-y-3 rounded-2xl border border-bad/15 bg-bad/[0.03] p-5">
              {consList.map((c) => (
                <li key={c} className="flex gap-3 text-sm leading-6 text-zinc-200">
                  <Minus className="mt-1 size-4 shrink-0 text-bad" aria-hidden="true" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section title="Fees, limits and rewards">
          <dl className="divide-y divide-line rounded-2xl border border-line bg-surface/50 px-5">
            <FactRow label="Rewards" value={card.rewardSummary} />
            <FactRow label="Card and plan fees" value={card.annualFee} />
            <FactRow label="Fee on every purchase" value={card.spendFeePct ? `${formatPct(card.spendFeePct)} of each purchase or top-up` : undefined} />
            <FactRow label="Foreign exchange" value={card.fxFee} />
            <FactRow label="ATM withdrawals" value={card.atm} />
            <FactRow label="Sign-up bonus" value={card.signupBonus} />
            <FactRow label="Staking or holding" value={card.stakingRequired} />
            <FactRow label="Fund it with" value={card.supportedAssets} />
            <FactRow label="Card currencies" value={card.baseCurrencies.join(', ')} />
            <FactRow label="Issued by" value={card.issuedBy} />
            <FactRow label="Apple Pay / Google Pay" value={card.mobilePay ? 'Supported' : 'Not supported'} />
          </dl>
        </Section>

        <Section id="availability" title={`Where you can get the ${card.name}`}>
          <p className="max-w-3xl text-[15px] leading-7 text-zinc-400">
            {card.regionsText}.{card.availability.note ? ` ${card.availability.note}` : ''}
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-white">Available ({yes.length} of our featured countries)</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {yes.map(({ country, level }) => (
                  <li key={country.code}>
                    <Link
                      href={`/best-crypto-cards/${country.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/60 px-3 py-1 text-sm text-zinc-200 hover:border-line-strong"
                    >
                      {level === 'confirmed' ? (
                        <CircleCheck className="size-3.5 text-good" aria-hidden="true" />
                      ) : (
                        <CircleDashed className="size-3.5 text-warn" aria-hidden="true" />
                      )}
                      {country.name}
                      <span className="sr-only">{level === 'confirmed' ? '(available)' : '(likely available)'}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Not available</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {no.map(({ country }) => (
                  <li key={country.code}>
                    <Link
                      href={`/best-crypto-cards/${country.slug}`}
                      className="inline-flex rounded-full border border-line px-3 py-1 text-sm text-zinc-500 hover:text-zinc-300"
                    >
                      {country.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-5 text-xs text-muted">
            <span className="text-good">Available</span> means the issuer lists the country. <span className="text-warn">Likely</span> means the
            issuer serves the region without naming the country: confirm in the app before applying.
          </p>
        </Section>

        {card.perks.length > 0 && (
          <Section title="Perks">
            <ul className="grid gap-3 sm:grid-cols-2">
              {card.perks.map((perk) => (
                <li key={perk} className="flex gap-3 rounded-xl border border-line bg-surface/50 p-4 text-sm leading-6 text-zinc-300">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                  {perk}
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section title="Frequently asked questions">
          <Faq items={faqs} />
        </Section>
      </Container>

      {(alternatives.length > 0 || comparisons.length > 0) && (
        <Container className="mt-6">
          <section className="border-t border-line py-12">
            <h2 className="text-xl font-semibold tracking-tight text-white">Alternatives to the {card.name}</h2>
            <p className="mt-2 text-sm text-muted">The highest-earning cards available in the same countries, at $1,500 a month of spend.</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {alternatives.map((alt) => (
                <CardTile key={alt.id} card={alt} placement="card_page_alternative" />
              ))}
            </div>
            {comparisons.length > 0 && (
              <div className="mt-10">
                <h3 className="text-sm font-semibold text-white">Head-to-head comparisons</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {comparisons.map(([a, b]) => (
                    <li key={pairSlug(a, b)}>
                      <Link
                        href={`/compare/${pairSlug(a, b)}`}
                        className="inline-flex rounded-full border border-line bg-surface/60 px-3.5 py-1.5 text-sm text-zinc-300 hover:border-accent/30 hover:text-white"
                      >
                        {getCard(a)!.name} vs {getCard(b)!.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </Container>
      )}

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'PaymentCard',
          name: card.name,
          url: absoluteUrl(`/cards/${card.id}`),
          image: absoluteUrl(card.logo),
          description: card.verdict ?? card.rewardSummary,
          brand: { '@type': 'Brand', name: card.issuer },
          provider: { '@type': 'Organization', name: card.issuer, url: card.officialLink },
          cashBack: card.cashbackMax ?? false,
          contactlessPayment: true,
          feesAndCommissionsSpecification: `Card fees: ${card.annualFee}. FX: ${card.fxFee}. ATM: ${card.atm}.`,
          areaServed: card.regionsText,
        }}
      />
    </>
  );
}
