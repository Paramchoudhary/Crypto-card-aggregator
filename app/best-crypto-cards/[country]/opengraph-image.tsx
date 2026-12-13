import { LAST_REVIEWED } from '@/lib/data/cards';
import { countries, countryBySlug } from '@/lib/data/countries';
import { countryGuide } from '@/lib/countryGuide';
import { logoData, OG_CONTENT_TYPE, OG_SIZE, renderOg } from '@/lib/og';
import { monthYear } from '@/lib/seo';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Best crypto cards by country on CryptoAgg';

export function generateStaticParams() {
  return countries.map((c) => ({ country: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ country: string }> }) {
  const { country: slug } = await params;
  const country = countryBySlug.get(slug)!;
  const guide = countryGuide(country);
  const top = guide.ranked.filter((r) => r.card.status === 'live').slice(0, 3);
  return renderOg({
    eyebrow: `Country guide · ${monthYear(LAST_REVIEWED)}`,
    title: `Best crypto cards in ${country.name}`,
    subtitle: 'Ranked by real yearly earnings after caps and fees.',
    stats: [
      { label: 'Cards available', value: String(guide.available.length) },
      { label: 'Issuer-confirmed', value: String(guide.confirmed) },
      ...(top[0] ? [{ label: 'Top pick', value: top[0].card.issuer }] : []),
    ],
    logos: await Promise.all(top.map((r) => logoData(r.card.logo))),
  });
}
