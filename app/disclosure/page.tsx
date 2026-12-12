import Link from 'next/link';
import { cards, getCard } from '@/lib/data/cards';
import { referralLinks } from '@/lib/referrals';
import { pageMetadata } from '@/lib/seo';
import { Container, SectionHeading } from '@/components/site/Section';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { Prose } from '@/components/site/Prose';
import { IssuerLogo } from '@/components/cards/IssuerLogo';

export const metadata = pageMetadata({
  title: 'Affiliate Disclosure',
  description: 'Which crypto cards on CryptoAgg use referral links, how we earn money and why it never changes our rankings.',
  path: '/disclosure',
});

export default function DisclosurePage() {
  const referralCards = Object.keys(referralLinks)
    .map((id) => getCard(id))
    .filter((c) => c !== undefined);
  const sponsored = cards.filter((c) => c.sponsored);

  return (
    <Container className="max-w-3xl pt-6 sm:pt-10">
      <Breadcrumbs items={[{ name: 'Affiliate disclosure', href: '/disclosure' }]} />
      <SectionHeading
        as="h1"
        className="mt-6"
        eyebrow="Transparency"
        title="Affiliate disclosure"
        description="CryptoAgg is free to use. This page lists exactly where we can earn money, and what that money can never buy."
      />

      <Prose className="mt-12">
        <h2>Referral links</h2>
        <p>
          Some &ldquo;Get card&rdquo; buttons are referral links. If you sign up through one, the issuer may pay us a commission or bonus. It costs
          you nothing, and in some cases you get a sign-up bonus too.
        </p>
        <p>
          Right now {referralCards.length} of the {cards.length} cards we list have a referral link:
        </p>
      </Prose>

      <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {referralCards.map((card) => (
          <li key={card.id}>
            <Link
              href={`/cards/${card.id}`}
              className="flex items-center gap-3 rounded-xl border border-line bg-surface/60 p-3 text-sm font-medium text-white transition hover:border-accent/30"
            >
              <IssuerLogo src={card.logo} name={card.issuer} className="size-8" />
              {card.name}
            </Link>
          </li>
        ))}
      </ul>

      <Prose className="mt-8">
        <p>
          Every other card links straight to the issuer&apos;s official website, and we earn nothing when you sign up. On card pages, the line under
          the button says which kind of link it is.
        </p>

        <h2>What money never changes</h2>
        <ul>
          <li>The calculator and every ranking: they use the same formula for every card, whether we earn from it or not.</li>
          <li>Editor&apos;s picks, verdicts, pros and cons.</li>
          <li>Which cards we list: we include cards we earn nothing from, and we move cards to the graveyard when they close.</li>
        </ul>

        <h2>Sponsored placements</h2>
        <p>
          {sponsored.length
            ? `${sponsored.length === 1 ? 'One card is' : `${sponsored.length} cards are`} shown in a paid placement right now. `
            : 'There are no paid placements right now. '}
          If an issuer ever pays for placement, the card shows a visible &ldquo;Sponsored&rdquo; label wherever that placement appears, and it is
          never moved up in the calculator or country rankings.
        </p>

        <h2>How the links work</h2>
        <p>
          All card buttons go through a short link on our own domain (<code>cryptoagg.io/go/card-name</code>), which forwards you to the referral or
          official page. It lets us count clicks per card without collecting anything about you. The links are marked{' '}
          <code>rel=&quot;sponsored&quot;</code> for search engines.
        </p>
      </Prose>
    </Container>
  );
}
