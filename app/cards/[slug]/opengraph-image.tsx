import { cards, getCard, LAST_REVIEWED } from '@/lib/data/cards';
import { feeShort, fxLabel } from '@/lib/derive';
import { formatPct } from '@/lib/format';
import { logoData, OG_CONTENT_TYPE, OG_SIZE, renderOg } from '@/lib/og';
import { monthYear } from '@/lib/seo';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Crypto card review on CryptoAgg';

export function generateStaticParams() {
  return cards.map((card) => ({ slug: card.id }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const card = getCard(slug)!;
  return renderOg({
    eyebrow: `Card review · ${monthYear(LAST_REVIEWED)}`,
    title: card.name,
    subtitle: card.rewardSummary,
    stats: [
      { label: 'Cashback', value: card.cashbackMax ? `${formatPct(card.cashbackMax)}` : 'None' },
      { label: 'Card fees', value: feeShort(card) },
      { label: 'FX fee', value: fxLabel(card) },
    ],
    heroLogo: await logoData(card.logo),
  });
}
