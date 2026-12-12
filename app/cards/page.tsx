import Link from 'next/link';
import { cards, editorsPicks, LAST_REVIEWED } from '@/lib/data/cards';
import { graveyard } from '@/lib/data/graveyard';
import { formatDate } from '@/lib/format';
import { monthYear, pageMetadata } from '@/lib/seo';
import { absoluteUrl } from '@/lib/site';
import { Container, SectionHeading } from '@/components/site/Section';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { JsonLd } from '@/components/site/JsonLd';
import { Explorer } from '@/components/explorer/Explorer';
import { IssuerLogo } from '@/components/cards/IssuerLogo';

export const revalidate = 86400;

export const metadata = pageMetadata({
  title: `All ${cards.length} Crypto Cards Compared (${monthYear(LAST_REVIEWED)})`,
  description: `Every live crypto debit and credit card in one place: cashback, annual fees, FX fees, custody, KYC and country availability for ${cards.length} cards, verified ${formatDate(LAST_REVIEWED)}.`,
  path: '/cards',
});

export default function CardsPage() {
  return (
    <Container className="pt-6 sm:pt-10">
      <Breadcrumbs items={[{ name: 'All cards', href: '/cards' }]} />
      <SectionHeading
        as="h1"
        className="mt-6"
        eyebrow={`Verified ${formatDate(LAST_REVIEWED)}`}
        title={`All ${cards.length} crypto cards`}
        description={
          <>
            Every crypto card you can still sign up for, checked against the issuer&apos;s own pages. {graveyard.length} cards that closed or
            paused sign-ups are in the{' '}
            <Link href="/graveyard" className="text-zinc-200 underline decoration-white/20 underline-offset-2 hover:text-white">
              graveyard
            </Link>
            .
          </>
        }
      />
      <nav aria-label="Editor's picks" className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {editorsPicks.map((card) => (
          <Link
            key={card.id}
            href={`/cards/${card.id}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-surface/60 py-1 pl-1 pr-3 text-sm transition hover:border-accent/30"
          >
            <IssuerLogo src={card.logo} name={card.issuer} className="size-6 rounded-full" />
            <span className="text-zinc-200">{card.editorsPick!.label}</span>
          </Link>
        ))}
      </nav>
      <div className="mt-10">
        <Explorer cards={cards} />
      </div>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'All crypto cards',
          numberOfItems: cards.length,
          itemListElement: cards.map((card, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: absoluteUrl(`/cards/${card.id}`),
            name: card.name,
          })),
        }}
      />
    </Container>
  );
}
