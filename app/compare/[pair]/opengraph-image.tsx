import { LAST_REVIEWED } from '@/lib/data/cards';
import { pairSlug, parsePair, popularPairs } from '@/lib/compare';
import { formatPct } from '@/lib/format';
import { logoData, OG_CONTENT_TYPE, OG_SIZE, renderOg } from '@/lib/og';
import { monthYear } from '@/lib/seo';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Crypto card comparison on CryptoAgg';

export function generateStaticParams() {
  return popularPairs.map(([a, b]) => ({ pair: pairSlug(a, b) }));
}

export default async function Image({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  const parsed = parsePair(pair);
  if (!parsed) {
    return renderOg({ eyebrow: 'Compare', title: 'Compare crypto cards side by side' });
  }
  const [a, b] = parsed;
  return renderOg({
    eyebrow: `Head to head · ${monthYear(LAST_REVIEWED)}`,
    title: `${a.name} vs ${b.name}`,
    subtitle: 'Yearly earnings, fees, custody and where each card works.',
    stats: [
      { label: a.name, value: a.cashbackMax ? `${formatPct(a.cashbackMax)} back` : 'No cashback' },
      { label: b.name, value: b.cashbackMax ? `${formatPct(b.cashbackMax)} back` : 'No cashback' },
    ],
    logos: await Promise.all([logoData(a.logo), logoData(b.logo)]),
  });
}
