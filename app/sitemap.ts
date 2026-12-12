import type { MetadataRoute } from 'next';
import { cards, LAST_REVIEWED } from '@/lib/data/cards';
import { countries } from '@/lib/data/countries';
import { popularPairs, pairSlug } from '@/lib/compare';
import { absoluteUrl, site } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(`${LAST_REVIEWED}T00:00:00Z`);
  const entry = (path: string, priority: number, changeFrequency: 'daily' | 'weekly' | 'monthly' = 'weekly') => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency,
    priority,
  });

  return [
    entry('/', 1, 'daily'),
    entry('/cards', 0.9, 'daily'),
    entry('/calculator', 0.9),
    entry('/best-crypto-cards', 0.9),
    entry('/compare', 0.7),
    entry('/graveyard', 0.7),
    entry('/updates', 0.6, 'daily'),
    entry('/about', 0.4, 'monthly'),
    entry('/disclosure', 0.3, 'monthly'),
    entry('/privacy', 0.2, 'monthly'),
    ...(site.contactEmail ? [entry('/advertise', 0.3, 'monthly')] : []),
    ...cards.map((c) => entry(`/cards/${c.id}`, 0.8)),
    ...countries.map((c) => entry(`/best-crypto-cards/${c.slug}`, c.featured ? 0.8 : 0.6)),
    ...popularPairs.map(([a, b]) => entry(`/compare/${pairSlug(a, b)}`, 0.5)),
  ];
}
