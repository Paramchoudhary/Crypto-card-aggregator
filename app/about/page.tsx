import Link from 'next/link';
import { cards, LAST_REVIEWED } from '@/lib/data/cards';
import { countries } from '@/lib/data/countries';
import { graveyard } from '@/lib/data/graveyard';
import { DEFAULT_CALC } from '@/lib/rewards';
import { formatDate, formatMoney } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';
import { RISK_WARNING, site } from '@/lib/site';
import { Container, SectionHeading } from '@/components/site/Section';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { Prose } from '@/components/site/Prose';

export const metadata = pageMetadata({
  title: 'How We Rank Crypto Cards: Our Methodology',
  description:
    'How CryptoAgg verifies crypto card terms, calculates real yearly earnings after caps and fees, decides country availability and makes money.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <Container className="max-w-3xl pt-6 sm:pt-10">
      <Breadcrumbs items={[{ name: 'How we rank cards', href: '/about' }]} />
      <SectionHeading
        as="h1"
        className="mt-6"
        eyebrow="Methodology"
        title="How CryptoAgg works"
        description="An independent comparison of crypto debit and credit cards, built around one question: which card actually pays you the most where you live?"
      />

      <dl className="mt-10 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-line bg-line">
        {[
          { label: 'Live cards', value: cards.length },
          { label: 'Country guides', value: countries.length },
          { label: 'Closures tracked', value: graveyard.length },
        ].map((s) => (
          <div key={s.label} className="bg-surface px-4 py-4">
            <dt className="text-[11px] uppercase tracking-wider text-muted">{s.label}</dt>
            <dd className="mt-1 font-mono text-2xl font-semibold text-white">{s.value}</dd>
          </div>
        ))}
      </dl>

      <Prose className="mt-12">
        <h2>Where the data comes from</h2>
        <p>
          Every card is checked against the issuer&apos;s own website, help centre, fee schedule and terms, not against press releases or other
          comparison sites. Each card page shows the date it was last verified. The whole list was last reviewed on{' '}
          <strong>{formatDate(LAST_REVIEWED)}</strong>, and every change we find goes into the <Link href="/updates">updates log</Link>.
        </p>
        <p>
          Cards that shut down, pause sign-ups or get suspended are removed from the rankings and moved to the{' '}
          <Link href="/graveyard">graveyard</Link>, so you can see the track record of the whole industry.
        </p>

        <h2>How we calculate what a card pays</h2>
        <p>Headline cashback rates are misleading on their own, so every ranking on the site uses the same formula for each card and plan:</p>
        <ol>
          <li>
            <strong>Rewards</strong> on your monthly spend, following the card&apos;s spend bands (for example 3% on the first $2,000, then 1%) and
            any monthly cap.
          </li>
          <li>
            minus the <strong>FX fee</strong> when you spend in a currency the card does not hold,
          </li>
          <li>
            minus any <strong>fee charged on every purchase or top-up</strong>,
          </li>
          <li>
            minus the <strong>annual or monthly plan fee</strong> (unless your spend unlocks a fee waiver).
          </li>
        </ol>
        <p>
          The result is what the card would leave in your pocket over a year. Unless you change it, rankings assume{' '}
          {formatMoney(DEFAULT_CALC.monthlySpendUsd, 'USD', 0)} a month of spending in US dollars, allow paid plans, and leave out plans that need
          staking, VIP status or an invite. Country guides use the local currency instead. Rewards paid in tokens are counted at their value when
          paid; they can fall afterwards.
        </p>
        <p>
          We leave out sign-up bonuses, category bonuses, fixed per-transaction fees (such as $1 per top-up), ATM fees and shipping costs, because
          they depend too much on how you use the card. They are listed on each card page.
        </p>

        <h2>Country availability</h2>
        <ul>
          <li>
            <strong>Available</strong>: the issuer explicitly lists the country.
          </li>
          <li>
            <strong>Likely</strong>: the issuer serves the wider region without naming the country. Confirm in the app before you apply.
          </li>
          <li>
            <strong>Not available</strong>: the country is excluded, sanctioned or outside every region the card serves.
          </li>
        </ul>
        <p>
          India is our largest audience, so every card also has an explicit India status. Availability changes often: if a card turns you away, tell
          us and we will fix the listing.
        </p>

        <h2>Editor&apos;s picks</h2>
        <p>
          Picks like &ldquo;Best overall&rdquo; or &ldquo;Best wallet card&rdquo; are our judgement, based on value, reliability and how many people
          can actually get the card. They are not for sale, and most picks earn us nothing.
        </p>

        <h2>How we make money</h2>
        <p>
          Some &ldquo;Get card&rdquo; buttons are referral links: if you sign up through one, we may earn a commission or bonus at no cost to you.
          Referral links never change the calculator, the rankings, the picks or what we write. Paid placements, if we ever run them, are always
          labelled &ldquo;Sponsored&rdquo;. The full list is on our <Link href="/disclosure">affiliate disclosure</Link> page.
        </p>

        <h2>Corrections</h2>
        <p>
          Spotted a wrong fee, a closed card or a country that is missing?{' '}
          {site.contactEmail ? (
            <>
              Email <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> and we will check it against the issuer&apos;s terms.
            </>
          ) : (
            <>Let us know and we will check it against the issuer&apos;s terms.</>
          )}{' '}
          Every correction is logged on the <Link href="/updates">updates page</Link>.
        </p>

        <p className="rounded-2xl border border-line bg-surface/50 p-5 text-sm leading-6 text-muted">{RISK_WARNING}</p>
      </Prose>
    </Container>
  );
}
