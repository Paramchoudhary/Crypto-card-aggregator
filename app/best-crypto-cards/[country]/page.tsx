import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CircleCheck, CircleDashed, Info } from 'lucide-react';
import type { CryptoCard } from '@/lib/types';
import { editorsPicks, LAST_REVIEWED } from '@/lib/data/cards';
import { countries, countryBySlug, featuredCountries } from '@/lib/data/countries';
import { availabilityIn } from '@/lib/availability';
import { availableIn, countryGuide, type GuideRow } from '@/lib/countryGuide';
import { fromUsd, getRates, toUsd } from '@/lib/fx';
import { formatDate, formatMoney, formatPct, niceRound } from '@/lib/format';
import { fxLabel } from '@/lib/derive';
import { monthYear, pageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';
import { cn } from '@/lib/cn';
import { Container, SectionHeading } from '@/components/site/Section';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { Faq } from '@/components/site/Faq';
import { Flag } from '@/components/site/Flag';
import { JsonLd } from '@/components/site/JsonLd';
import { CardArt } from '@/components/cards/CardArt';
import { GetCardButton } from '@/components/cards/GetCardButton';
import { IssuerLogo } from '@/components/cards/IssuerLogo';

export const dynamicParams = false;
export const revalidate = 86400;

export function generateStaticParams() {
  return countries.map((c) => ({ country: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ country: string }> }): Promise<Metadata> {
  const { country: slug } = await params;
  const country = countryBySlug.get(slug);
  if (!country) return {};
  const n = availableIn(country).length;
  return pageMetadata({
    title: `Best Crypto Cards in ${country.name} (${monthYear(LAST_REVIEWED)})`,
    description: `${n} crypto cards work in ${country.name}. Ranked by what they actually pay on spending in ${country.currency} after cashback caps, FX and card fees, with issuer-confirmed availability.`,
    path: `/best-crypto-cards/${country.slug}`,
  });
}

const listNames = (list: CryptoCard[]) => {
  const names = list.map((c) => c.name);
  return names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
};

function Level({ level }: { level: GuideRow['level'] }) {
  return level === 'confirmed' ? (
    <span className="inline-flex items-center gap-1 text-good">
      <CircleCheck className="size-3" aria-hidden="true" /> Confirmed
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-warn">
      <CircleDashed className="size-3" aria-hidden="true" /> Likely
    </span>
  );
}

export default async function CountryPage({ params }: { params: Promise<{ country: string }> }) {
  const { country: slug } = await params;
  const country = countryBySlug.get(slug);
  if (!country) notFound();

  const { rates } = await getRates();
  const cur = rates[country.currency] ? country.currency : 'USD';
  const spendLocal = niceRound(fromUsd(1500, cur, rates));
  const spendUsd = toUsd(spendLocal, cur, rates);
  const money = (usd: number) => formatMoney(fromUsd(usd, cur, rates), cur, 0);
  const spendText = formatMoney(spendLocal, cur, 0);

  const guide = countryGuide(country, spendUsd);
  const holdsLocal = guide.available.filter((c) => c.baseCurrencies.includes(country.currency));
  const usdGuide = country.currency !== 'USD' && holdsLocal.length === 0 ? countryGuide(country, spendUsd, 'USD') : null;
  const podium = guide.ranked.filter((r) => r.card.status === 'live').slice(0, 3);
  const top = podium[0];
  const allNegative = guide.ranked.length > 0 && guide.ranked.every((r) => r.netAnnualUsd < 0);
  const missing = editorsPicks.filter((c) => availabilityIn(c, country) === 'unavailable');
  const sameRegion = countries.filter((c) => c.code !== country.code && country.regions[0] && c.regions[0] === country.regions[0]);
  const nearby = (sameRegion.length ? sameRegion : featuredCountries.filter((c) => c.code !== country.code)).slice(0, 14);
  const noFx = guide.available.filter((c) => c.baseCurrencies.includes(country.currency) || c.fxFeePct === 0);
  const lowestFx = [...guide.available].filter((c) => c.fxFeePct != null).sort((a, b) => a.fxFeePct! - b.fxFeePct!).slice(0, 3);
  const lightKyc = guide.available.filter((c) => c.kyc !== 'Required');
  const selfCustody = guide.available.filter((c) => c.custody === 'Self-Custody');
  const calcHref = `/calculator?spend=${spendLocal}&cur=${cur}&country=${country.code}`;

  const faqs = [
    {
      q: `What is the best crypto card in ${country.name}?`,
      a: !top
        ? `None of the cards we track pays modelled rewards in ${country.name} right now.`
        : allNegative
          ? `Every card available in ${country.name} costs more in fees than it pays back when you spend in ${country.currency}. The ${top.card.name} is the cheapest, at about ${money(-top.netAnnualUsd)} a year on ${spendText} a month.`
          : `On ${spendText} a month of spending in ${cur}, the ${top.card.name} comes out on top at about ${money(top.netAnnualUsd)} a year after fees${top.level === 'likely' ? ` (the issuer serves the region but does not name ${country.name}, so confirm in the app)` : ''}.${podium.length > 1 ? ` Next best: ${listNames(podium.slice(1).map((r) => r.card))}.` : ''}`,
    },
    {
      q: `Is there a crypto card with no FX fee in ${country.name}?`,
      a: noFx.length
        ? `Yes. ${listNames(noFx.slice(0, 6))} ${noFx.length === 1 ? `holds ${country.currency} or charges` : `hold ${country.currency} or charge`} no FX fee on purchases.`
        : `No card available in ${country.name} holds ${country.currency}, so purchases in ${country.currency} are converted with a fee. The lowest FX fees: ${lowestFx.map((c) => `${c.name} (${fxLabel(c)})`).join(', ')}.`,
    },
    {
      q: `Can I get a crypto card in ${country.name} without full KYC?`,
      a: lightKyc.length
        ? `${listNames(lightKyc)} ${lightKyc.length === 1 ? 'needs' : 'need'} only light verification. Expect limits on how much you can spend without full verification.`
        : `No. Every card available in ${country.name} requires full identity verification.`,
    },
    {
      q: `Which crypto cards in ${country.name} are self-custodial?`,
      a: selfCustody.length
        ? `${listNames(selfCustody)} ${selfCustody.length === 1 ? 'lets' : 'let'} you keep funds in your own wallet until you pay.`
        : `None of the cards available in ${country.name} is self-custodial.`,
    },
    {
      q: `How many crypto cards are available in ${country.name}?`,
      a: `${guide.available.length} of the cards we track accept residents of ${country.name}: ${guide.confirmed} list it explicitly and ${guide.likely} serve the region without naming it. Last checked ${formatDate(LAST_REVIEWED)}.`,
    },
  ];

  return (
    <>
      <Container className="pt-6 sm:pt-10">
        <Breadcrumbs
          items={[
            { name: 'Best cards by country', href: '/best-crypto-cards' },
            { name: country.name, href: `/best-crypto-cards/${country.slug}` },
          ]}
        />
        <SectionHeading
          as="h1"
          className="mt-6"
          eyebrow={`Country guide · ${monthYear(LAST_REVIEWED)}`}
          title={
            <>
              <Flag code={country.code} className="mr-3" />
              Best crypto cards in {country.name}
            </>
          }
          description={`${guide.available.length} cards accept residents of ${country.name}. We ranked them by what each would pay you on ${spendText} a month of spending in ${country.currency}, after cashback caps, FX fees, per-purchase fees and card fees.`}
        />
        <dl className="mt-8 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
          {[
            { label: 'Cards available', value: String(guide.available.length) },
            { label: 'Issuer-confirmed', value: String(guide.confirmed) },
            { label: 'Hold ' + country.currency, value: String(holdsLocal.length) },
            allNegative && top
              ? { label: 'Lowest cost / year', value: money(-top.netAnnualUsd) }
              : { label: 'Top net / year', value: top ? money(top.netAnnualUsd) : '—' },
          ].map((s) => (
            <div key={s.label} className="bg-surface px-4 py-3.5">
              <dt className="text-[11px] font-medium uppercase tracking-wider text-muted">{s.label}</dt>
              <dd className="mt-1 truncate font-mono text-lg font-semibold text-white">{s.value}</dd>
            </div>
          ))}
        </dl>
      </Container>

      {podium.length > 0 && (
        <Container className="mt-14">
          <h2 className="sr-only">Top picks</h2>
          <ol className="grid gap-5 md:grid-cols-3">
            {podium.map((row, i) => (
              <li
                key={row.card.id}
                className={cn(
                  'relative flex flex-col rounded-3xl border p-5',
                  i === 0 ? 'border-white/20 bg-surface-2/80' : 'border-line bg-surface/70',
                )}
              >
                <span className={cn('font-mono text-xs font-semibold uppercase tracking-wider', i === 0 ? 'text-accent' : 'text-muted')}>
                  {i === 0 ? `${allNegative ? 'Lowest cost' : 'Best'} in ${country.name}` : `#${i + 1}`}
                </span>
                <Link href={`/cards/${row.card.id}`} className="mt-4 hidden md:block" tabIndex={-1} aria-hidden="true">
                  <CardArt card={row.card} />
                </Link>
                <div className="mt-4 flex items-center gap-3 md:mt-5">
                  <IssuerLogo src={row.card.logo} name={row.card.issuer} className="size-10 md:hidden" />
                  <Link href={`/cards/${row.card.id}`} className="text-lg font-semibold text-white decoration-white/30 underline-offset-4 hover:underline">
                    {row.card.name}
                  </Link>
                </div>
                <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted">{row.card.rewardSummary}</p>
                <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted">{row.netAnnualUsd < 0 ? 'Costs / year' : 'Net / year'}</p>
                    <p className={cn('font-mono text-xl font-semibold', row.netAnnualUsd < 0 ? 'text-bad' : 'text-accent')}>
                      {money(Math.abs(row.netAnnualUsd))}
                    </p>
                  </div>
                  <p className="text-right text-xs">
                    <Level level={row.level} />
                    <span className="mt-0.5 block text-muted">{row.fxApplied ? `${formatPct(row.fxPct)} FX on ${country.currency}` : 'No FX fee'}</span>
                  </p>
                </div>
                <GetCardButton cardId={row.card.id} cardName={row.card.name} placement="country_podium" className="mt-5 w-full" />
              </li>
            ))}
          </ol>
        </Container>
      )}

      <Container className="mt-14 max-w-5xl">
        {country.code === 'IN' ? (
          <aside className="flex gap-3 rounded-2xl border border-warn/25 bg-warn/[0.05] p-5 text-sm leading-6 text-zinc-300">
            <Info className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden="true" />
            <div className="space-y-2">
              <p className="font-semibold text-white">Why every card shows a cost in India</p>
              <p>
                No crypto card holds Indian rupees, so purchases in INR are converted with a foreign-exchange fee, and most cards also charge for
                top-ups. That is why the cards below cost money when you pay in rupees. They make the most sense for paying in US dollars:
                international subscriptions, travel and online shopping abroad (see the second ranking below).
              </p>
              <p>
                Under current rules India taxes crypto gains at 30% and deducts 1% TDS on many crypto sales, which can apply when you sell crypto to
                top up a card. Speak to a tax adviser if you plan to spend large amounts.
              </p>
            </div>
          </aside>
        ) : (
          usdGuide && (
            <aside className="flex gap-3 rounded-2xl border border-line bg-surface/50 p-5 text-sm leading-6 text-zinc-300">
              <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <p>
                None of these cards holds {country.currency}, so purchases in {country.currency} pay an FX fee, which is included in the ranking. If
                you mostly pay in US dollars (subscriptions, travel, online shopping), see the second ranking below.
              </p>
            </aside>
          )
        )}

        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-xl font-semibold tracking-tight text-white">
              All {guide.ranked.length} ranked cards in {country.name}
            </h2>
            <p className="text-xs text-muted">
              Net per year on {spendText}/month in {country.currency}
            </p>
          </div>
          <ol className="mt-5 space-y-2.5">
            {guide.ranked.map((row, i) => (
              <li
                key={row.card.id}
                className="group relative flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-line bg-surface/60 p-4 transition hover:border-line-strong hover:bg-surface-2/70"
              >
                <span className="w-5 shrink-0 text-center font-mono text-sm text-muted">{i + 1}</span>
                <IssuerLogo src={row.card.logo} name={row.card.issuer} className="size-10 shrink-0" />
                <div className="min-w-0 flex-1 basis-40">
                  <Link href={`/cards/${row.card.id}`} className="font-semibold text-white after:absolute after:inset-0 decoration-white/30 underline-offset-4 hover:underline">
                    {row.card.name}
                  </Link>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                    {row.card.status === 'invite' ? 'Invite only · ' : ''}
                    {row.plan.name !== 'Standard' && row.card.rewards!.plans.length > 1 ? `${row.plan.name} plan · ` : ''}
                    {row.card.rewardSummary}
                  </p>
                </div>
                <div className="flex w-full items-center justify-between gap-4 pl-9 sm:w-auto sm:justify-end sm:pl-0">
                  <div className="sm:text-right">
                    <p className={cn('font-mono text-base font-semibold', row.netAnnualUsd < 0 ? 'text-bad' : 'text-white')}>
                      {money(row.netAnnualUsd)}
                      <span className="text-xs font-normal text-muted"> /yr</span>
                    </p>
                    <p className="text-xs">
                      <Level level={row.level} />
                      <span className="text-muted"> · {row.fxApplied ? `${formatPct(row.fxPct)} FX` : 'No FX'}</span>
                    </p>
                  </div>
                  <GetCardButton cardId={row.card.id} cardName={row.card.name} placement="country_list" size="sm" className="relative z-10" />
                </div>
              </li>
            ))}
          </ol>
          <Link href={calcHref} className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
            Change the spend amount in the calculator <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>

        {usdGuide && usdGuide.ranked.length > 0 && (
          <section className="mt-14 border-t border-line pt-10">
            <h2 className="text-xl font-semibold tracking-tight text-white">If you mostly pay in US dollars</h2>
            <p className="mt-2 text-sm text-muted">
              The same cards, ranked for {formatMoney(spendUsd, 'USD', 0)} a month spent in US dollars
              {cur !== 'USD' ? ` (yearly amounts in ${cur})` : ''}.
            </p>
            <ol className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {usdGuide.ranked.slice(0, 6).map((row, i) => (
                <li key={row.card.id} className="relative flex items-center gap-3 rounded-xl border border-line bg-surface/50 p-3">
                  <span className="w-4 text-center font-mono text-xs text-muted">{i + 1}</span>
                  <IssuerLogo src={row.card.logo} name={row.card.issuer} className="size-8" />
                  <Link href={`/cards/${row.card.id}`} className="min-w-0 flex-1 truncate text-sm font-medium text-white after:absolute after:inset-0 decoration-white/30 underline-offset-4 hover:underline">
                    {row.card.name}
                  </Link>
                  <span className={cn('font-mono text-sm', row.netAnnualUsd < 0 ? 'text-bad' : 'text-white')}>{money(row.netAnnualUsd)}/yr</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {guide.others.length > 0 && (
          <section className="mt-14 border-t border-line pt-10">
            <h2 className="text-xl font-semibold tracking-tight text-white">Also available in {country.name}</h2>
            <p className="mt-2 text-sm text-muted">Not ranked: these cards pay no fixed rewards, or only with staking, VIP levels or an invite.</p>
            <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {guide.others.map((card) => (
                <li key={card.id} className="relative flex items-center gap-3 rounded-xl border border-line bg-surface/50 p-3">
                  <IssuerLogo src={card.logo} name={card.issuer} className="size-8" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/cards/${card.id}`} className="block truncate text-sm font-medium text-white after:absolute after:inset-0 decoration-white/30 underline-offset-4 hover:underline">
                      {card.name}
                    </Link>
                    <p className="truncate text-xs text-muted">{card.rewardSummary}</p>
                  </div>
                  <span className="text-xs">
                    <Level level={guide.level(card) === 'confirmed' ? 'confirmed' : 'likely'} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {missing.length > 0 && (
          <section className="mt-14 border-t border-line pt-10">
            <h2 className="text-xl font-semibold tracking-tight text-white">Popular cards not available in {country.name}</h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {missing.map((card) => (
                <li key={card.id}>
                  <Link
                    href={`/cards/${card.id}`}
                    className="inline-flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 text-sm text-zinc-500 transition hover:text-zinc-300"
                  >
                    <IssuerLogo src={card.logo} name={card.issuer} className="size-6 rounded-full opacity-60 grayscale" />
                    {card.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-14 border-t border-line pt-10">
          <h2 className="text-xl font-semibold tracking-tight text-white">Crypto cards in {country.name}: FAQ</h2>
          <div className="mt-6">
            <Faq items={faqs} />
          </div>
        </section>

        <section className="mt-14 border-t border-line pt-10">
          <h2 className="text-sm font-semibold text-white">{sameRegion.length ? 'Nearby countries' : 'Other country guides'}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {nearby.map((c) => (
              <li key={c.code}>
                <Link
                  href={`/best-crypto-cards/${c.slug}`}
                  className="inline-flex rounded-full border border-line bg-surface/60 px-3.5 py-1.5 text-sm text-zinc-300 hover:border-accent/30 hover:text-white"
                >
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/best-crypto-cards" className="inline-flex rounded-full px-3.5 py-1.5 text-sm text-accent hover:underline">
                All countries
              </Link>
            </li>
          </ul>
        </section>
      </Container>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: `Best crypto cards in ${country.name}`,
          numberOfItems: guide.ranked.length,
          itemListElement: guide.ranked.map((row, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: absoluteUrl(`/cards/${row.card.id}`),
            name: row.card.name,
          })),
        }}
      />
    </>
  );
}
