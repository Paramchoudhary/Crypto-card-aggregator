import { cards, editorsPicks, LAST_REVIEWED } from '@/lib/data/cards';
import { countries } from '@/lib/data/countries';
import { graveyard } from '@/lib/data/graveyard';
import { logoData, OG_CONTENT_TYPE, OG_SIZE, renderOg } from '@/lib/og';
import { monthYear } from '@/lib/seo';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'CryptoAgg: compare the best crypto cards';

export default async function Image() {
  return renderOg({
    eyebrow: `Updated ${monthYear(LAST_REVIEWED)}`,
    title: 'Find the crypto card that actually pays you the most',
    subtitle: 'Real cashback after caps and fees, availability in your country, custody and KYC.',
    stats: [
      { label: 'Live cards', value: String(cards.length) },
      { label: 'Countries', value: String(countries.length) },
      { label: 'Closures tracked', value: String(graveyard.length) },
    ],
    logos: await Promise.all(editorsPicks.slice(0, 6).map((c) => logoData(c.logo))),
  });
}
