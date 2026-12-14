import { cards, LAST_REVIEWED } from '@/lib/data/cards';
import { getRates } from '@/lib/fx';
import { formatDate } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';
import { Container, SectionHeading } from '@/components/site/Section';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { Faq } from '@/components/site/Faq';
import { Calculator } from '@/components/calculator/Calculator';

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: 'Crypto Card Cashback Calculator: Which Card Earns You the Most?',
  description: `Enter what you spend each month and where you live. We rank ${cards.length} crypto cards by what you would actually earn after cashback caps, FX fees, per-purchase fees and annual fees.`,
  path: '/calculator',
});

const FAQ = [
  {
    q: 'How does the calculator rank crypto cards?',
    a: 'For every card and plan you can join, it works out the rewards on your monthly spend (following each card’s spend bands and monthly cap), then subtracts FX fees when you spend in a currency the card does not hold, any fee charged on every purchase or top-up, and the annual or monthly plan fee. Cards are sorted by what is left per year.',
  },
  {
    q: 'Why is a 5% card ranked below a 3% card?',
    a: 'Because of caps and fees. A card paying 5% but capped at $10 a month earns at most $120 a year, while a card paying 3% on the first $2,000 a month can earn $720. FX fees of 1.5% to 2.5% also wipe out most cashback if you spend in another currency.',
  },
  {
    q: 'What do the plan filters do?',
    a: '“Include paid plans” allows plans with an annual or monthly fee. “Allow staking, balance or VIP requirements” allows plans that need you to lock a token, keep a minimum balance or reach an exchange VIP level. “Invite or referral-based plans” allows plans that need an access code or monthly referrals.',
  },
  {
    q: 'Are token rewards counted at face value?',
    a: 'Yes, at the value when they are paid. Rewards in tokens like ETHFI, CRO, AVAX or XPL can lose (or gain) value after you receive them, so stablecoin and bitcoin rewards are more predictable.',
  },
  {
    q: 'What is not included?',
    a: 'Sign-up bonuses, category bonuses (such as extra cashback on dining or subscriptions), fixed per-transaction fees like “$1 per top-up”, ATM fees and card shipping costs. Check each card’s page for the full fee list.',
  },
];

export default async function CalculatorPage() {
  const rates = await getRates();
  return (
    <Container className="pt-6 sm:pt-10">
      <Breadcrumbs items={[{ name: 'Calculator', href: '/calculator' }]} />
      <SectionHeading
        as="h1"
        className="mt-6"
        eyebrow="Cashback calculator"
        title="Which crypto card earns you the most?"
        description={`Set your monthly spend and country. Every card is ranked by what it actually pays after caps and fees, using terms verified on ${formatDate(LAST_REVIEWED)}.`}
      />
      <div className="mt-10">
        <Calculator cards={cards} rates={rates} />
      </div>
      <section className="mt-20 grid gap-10 border-t border-line pt-14 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHeading eyebrow="FAQ" title="How the numbers work" className="self-start lg:sticky lg:top-24" />
        <Faq items={FAQ} />
      </section>
    </Container>
  );
}
