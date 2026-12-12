import { notFound } from 'next/navigation';
import { Mail } from 'lucide-react';
import { cards } from '@/lib/data/cards';
import { countries } from '@/lib/data/countries';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';
import { Container, SectionHeading } from '@/components/site/Section';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { Prose } from '@/components/site/Prose';

export const metadata = pageMetadata({
  title: 'List Your Crypto Card on CryptoAgg',
  description: 'Issuers: get your crypto card listed, update your terms or ask about clearly labelled sponsored placements.',
  path: '/advertise',
});

export default function AdvertisePage() {
  if (!site.contactEmail) notFound();
  const mail = `mailto:${site.contactEmail}?subject=${encodeURIComponent('Listing on CryptoAgg')}`;

  return (
    <Container className="max-w-3xl pt-6 sm:pt-10">
      <Breadcrumbs items={[{ name: 'List your card', href: '/advertise' }]} />
      <SectionHeading
        as="h1"
        className="mt-6"
        eyebrow="For issuers"
        title="List your crypto card"
        description={`CryptoAgg compares ${cards.length} crypto cards with country guides for ${countries.length} countries. People arrive here when they are choosing a card.`}
      />

      <Prose className="mt-12">
        <h2>Free listings</h2>
        <p>
          Any live crypto card that people can actually sign up for can be listed for free. Send us your fee schedule, reward terms and the list of
          supported countries, and tell us when anything changes.
        </p>

        <h2>Referral and affiliate programmes</h2>
        <p>
          If you run a referral or affiliate programme, we are happy to use it. It changes nothing in the rankings, and it is disclosed on our
          affiliate disclosure page.
        </p>

        <h2>Sponsored placements</h2>
        <p>
          We offer a small number of placements, always marked &ldquo;Sponsored&rdquo;. They never change the calculator results, country rankings,
          editor&apos;s picks or what we write about your card.
        </p>
      </Prose>

      <a
        href={mail}
        className="mt-10 inline-flex h-12 items-center gap-2 rounded-xl bg-accent px-6 text-base font-semibold text-accent-ink transition hover:bg-accent-strong"
      >
        <Mail className="size-4" aria-hidden="true" /> {site.contactEmail}
      </a>
    </Container>
  );
}
