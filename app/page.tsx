import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cards, editorsPicks, LAST_REVIEWED } from '@/lib/data/cards';
import { closedInLastYear, graveyard, graveyardAt } from '@/lib/data/graveyard';
import { updatesSorted } from '@/lib/data/updates';
import { countries, featuredCountries } from '@/lib/data/countries';
import { availabilityIn } from '@/lib/availability';
import { getRates } from '@/lib/fx';
import { pageMetadata, monthYear } from '@/lib/seo';
import { site } from '@/lib/site';
import { Container, SectionHeading } from '@/components/site/Section';
import { Faq } from '@/components/site/Faq';
import { JsonLd } from '@/components/site/JsonLd';
import { AlertsSignup } from '@/components/site/AlertsSignup';
import { Explorer } from '@/components/explorer/Explorer';
import { Hero } from '@/components/home/Hero';
import { PicksRibbon } from '@/components/home/PicksRibbon';
import { WhyUs } from '@/components/home/WhyUs';
import { GraveyardTeaser } from '@/components/home/GraveyardTeaser';
import { CountryGrid } from '@/components/home/CountryGrid';
import { absoluteUrl } from '@/lib/site';

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: `Best Crypto Cards (${monthYear(LAST_REVIEWED)}): Compare ${cards.length} Debit & Credit Cards`,
  description: site.description,
  path: '/',
  absoluteTitle: true,
});

const HOME_FAQ = [
  {
    q: 'What is the best crypto card right now?',
    a: 'For most people it is ether.fi Cash: 3% back on the first $2,000 you spend each month with no annual fee, your funds stay in self-custody, and it works in 92 countries plus 30 US states. Ethena Pay pays more (4% on the first $2,500, paid in AVAX) in 48 countries including 31 US states, but not yet in the UK or EU. In the US, the Coinbase One Card (2% back in bitcoin on everything) is the strongest crypto credit card if you pay for Coinbase One, and the Gemini Credit Card is the best with no membership fee. Use the calculator to see which card earns the most at your spending level.',
  },
  {
    q: 'Which crypto cards work in India?',
    a: 'Very few. Most big crypto cards, including ether.fi Cash, Jupiter, KAST, RedotPay, Bybit and Bitget Wallet, do not accept residents of India. Three cards explicitly do: Kripicard (instant virtual Visa or Mastercard, 4% + $1 per top-up), SolCard (virtual cards; the verified Platinum card has no top-up fee) and Xapo Bank (a licensed bank account with a $1,000 yearly membership). TapX and Kolo do not say whether India is supported. Our India page compares every option.',
  },
  {
    q: 'What is the difference between custodial and self-custody cards?',
    a: 'With a custodial card the company holds your crypto, like a bank account. With a self-custody card your funds stay in a wallet you control and are only converted at the moment you pay. Self-custody cards protected users when issuers like Kulipa shut down in 2026: cards stopped working but the money stayed in users’ wallets.',
  },
  {
    q: 'Why does CryptoAgg rank cards differently from the headline cashback rate?',
    a: 'Headline rates hide caps, spend bands, FX fees and annual fees. A card advertising 5% that caps rewards at $15 a month pays less than a 2% card without a cap once you spend more than $750. We rank by estimated net earnings after all of these.',
  },
  {
    q: 'Is spending crypto with a card taxable?',
    a: 'In many countries, paying with crypto counts as selling it, which can be a taxable event, and crypto rewards may count as income. Rules differ by country, so check with a local tax adviser. Paying from a stablecoin balance usually keeps gains and losses small.',
  },
  {
    q: 'How does CryptoAgg make money?',
    a: 'Some “Get card” links are affiliate links, so we may earn a commission if you sign up, at no cost to you. This never changes the order of cards, the calculator results or our picks. Sponsored placements, if any, are always labeled.',
  },
];

export default async function HomePage() {
  const rates = await getRates();
  const showcase = [editorsPicks[0], editorsPicks[1]].filter(Boolean);
  const counts = Object.fromEntries(
    featuredCountries.map((c) => [c.code, cards.filter((card) => availabilityIn(card, c) !== 'unavailable').length]),
  );
  const closedCount = graveyard.length;
  const { closingSoon, past } = graveyardAt();

  return (
    <>
      <Hero
        cards={cards}
        showcase={showcase}
        rates={rates}
        latest={updatesSorted.find((u) => u.kind !== 'site') ?? updatesSorted[0]}
        lastReviewed={LAST_REVIEWED}
        stats={[
          { label: 'Live cards', value: String(cards.length) },
          { label: 'Closures tracked', value: String(closedCount) },
          { label: 'Country guides', value: String(countries.length) },
        ]}
      />

      <section className="py-10 sm:py-14">
        <Container>
          <SectionHeading
            eyebrow={`Editor's picks · ${monthYear(LAST_REVIEWED)}`}
            title="The best crypto cards, by what matters to you"
            description="Hand-picked from every live card after checking fees, caps and availability. Picks are never paid for."
            action={
              <Link href="/about" className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-white">
                How we pick <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            }
          />
          <div className="mt-8">
            <PicksRibbon picks={editorsPicks} />
          </div>
        </Container>
      </section>

      <section id="cards" className="scroll-mt-20 py-10 sm:py-14">
        <Container>
          <Explorer
            cards={cards}
            initialLimit={9}
            heading={
              <SectionHeading
                className="mb-6"
                eyebrow="Compare"
                title={`All ${cards.length} crypto cards`}
                description="Filter by country, custody, fees and KYC. Add up to four cards to compare them side by side."
              />
            }
          />
        </Container>
      </section>

      <section className="py-14 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Why CryptoAgg" title="Built to answer one question: which card should I get?" />
          <div className="mt-8">
            <WhyUs />
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="The graveyard"
            title="Cards that closed, so you don't get caught"
            description={`${closedInLastYear()} crypto card programmes closed or paused in the last 12 months alone.`}
          />
          <div className="mt-8">
            <GraveyardTeaser entries={past.slice(0, 6)} closing={closingSoon} />
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="By country"
            title="Best crypto cards where you live"
            description="Numbers show how many cards serve each country."
            action={
              <Link href="/best-crypto-cards" className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-white">
                All countries <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            }
          />
          <div className="mt-8">
            <CountryGrid countries={featuredCountries.slice(0, 20)} counts={counts} />
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            eyebrow="FAQ"
            title="Crypto cards, answered"
            description="Straight answers to what people ask before picking a card."
            className="self-start lg:sticky lg:top-24"
          />
          <Faq items={HOME_FAQ} />
        </Container>
      </section>

      <section className="py-10">
        <Container>
          <AlertsSignup endpoint={site.newsletterEndpoint} closedCount={closedCount} />
        </Container>
      </section>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Best crypto cards',
          itemListOrder: 'https://schema.org/ItemListOrderDescending',
          numberOfItems: editorsPicks.length,
          itemListElement: editorsPicks.map((card, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: absoluteUrl(`/cards/${card.id}`),
            name: card.name,
          })),
        }}
      />
    </>
  );
}
