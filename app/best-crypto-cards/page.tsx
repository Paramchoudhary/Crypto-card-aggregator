import Link from 'next/link';
import type { Country } from '@/lib/types';
import { cards, LAST_REVIEWED } from '@/lib/data/cards';
import { countries, countryByCode } from '@/lib/data/countries';
import { countryGuide } from '@/lib/countryGuide';
import { monthYear, pageMetadata } from '@/lib/seo';
import { Container, SectionHeading } from '@/components/site/Section';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { IssuerLogo } from '@/components/cards/IssuerLogo';

export const metadata = pageMetadata({
  title: `Best Crypto Cards by Country (${monthYear(LAST_REVIEWED)})`,
  description: `Which crypto cards work where you live? Country guides for ${countries.length} countries, ranking ${cards.length} cards by real yearly earnings after caps and fees.`,
  path: '/best-crypto-cards',
});

const MOST_SEARCHED = ['IN', 'US', 'GB', 'CA', 'AU', 'DE', 'AE', 'NG', 'PH', 'BR', 'SG', 'FR', 'TR', 'MX', 'PK'];

const GROUPS: { name: string; match: (c: Country) => boolean }[] = [
  { name: 'North America', match: (c) => c.code === 'US' || c.code === 'CA' },
  { name: 'Europe', match: (c) => c.regions.some((r) => r === 'EEA' || r === 'UK' || r === 'CH') || c.regions.length === 0 },
  { name: 'Asia', match: (c) => c.regions.includes('APAC') },
  { name: 'Middle East & North Africa', match: (c) => c.regions.includes('MENA') },
  { name: 'Sub-Saharan Africa', match: (c) => c.regions.includes('AFRICA') },
  { name: 'Latin America', match: (c) => c.regions.includes('LATAM') },
  { name: 'Oceania', match: (c) => c.regions.includes('OCEANIA') },
];

export default function CountriesPage() {
  const guides = new Map(countries.map((c) => [c.code, countryGuide(c)]));
  const placed = new Set<string>();
  const groups = GROUPS.map((g) => {
    const list = countries.filter((c) => !placed.has(c.code) && g.match(c));
    list.forEach((c) => placed.add(c.code));
    return { ...g, list };
  }).filter((g) => g.list.length > 0);

  return (
    <Container className="pt-6 sm:pt-10">
      <Breadcrumbs items={[{ name: 'Best cards by country', href: '/best-crypto-cards' }]} />
      <SectionHeading
        as="h1"
        className="mt-6"
        eyebrow={`Country guides · ${monthYear(LAST_REVIEWED)}`}
        title="Best crypto cards by country"
        description="Most crypto cards only work in some countries, and fees depend on the currency you spend in. Pick your country to see which cards accept you and what each would actually pay you."
      />

      <section className="mt-12">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Most searched</h2>
        <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {MOST_SEARCHED.map((code) => countryByCode.get(code)!).map((c) => {
            const top = guides.get(c.code)!.ranked.find((r) => r.card.status === 'live');
            return (
              <li key={c.code}>
                <Link
                  href={`/best-crypto-cards/${c.slug}`}
                  className="group flex h-full flex-col justify-between gap-3 rounded-xl border border-line bg-surface/60 p-4 transition hover:border-accent/30 hover:bg-surface-2"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-white">{c.name}</span>
                    <span className="font-mono text-xs text-zinc-500">{guides.get(c.code)!.available.length}</span>
                  </span>
                  {top && (
                    <span className="flex items-center gap-2 text-xs text-muted">
                      <IssuerLogo src={top.card.logo} name={top.card.issuer} className="size-5 rounded-full" />
                      <span className="truncate">Top: {top.card.issuer}</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-14 space-y-12">
        {groups.map((group) => (
          <section key={group.name}>
            <h2 className="border-b border-line pb-3 text-lg font-semibold text-white">{group.name}</h2>
            <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
              {group.list.map((c) => {
                const guide = guides.get(c.code)!;
                const top = guide.ranked.find((r) => r.card.status === 'live');
                return (
                  <li key={c.code}>
                    <Link
                      href={`/best-crypto-cards/${c.slug}`}
                      className="group flex items-center justify-between gap-3 rounded-lg px-2 py-2 transition hover:bg-white/[0.03]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="inline-flex h-5 w-7 shrink-0 items-center justify-center rounded bg-white/[0.06] font-mono text-[10px] font-semibold text-zinc-400">
                          {c.code}
                        </span>
                        <span className="truncate text-sm text-zinc-200 group-hover:text-white">{c.name}</span>
                      </span>
                      <span className="shrink-0 text-xs text-muted">
                        {guide.available.length} cards{top ? ` · ${top.card.issuer}` : ''}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </Container>
  );
}
