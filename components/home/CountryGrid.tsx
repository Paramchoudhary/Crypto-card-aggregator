import Link from 'next/link';
import type { Country } from '@/lib/types';

export function CountryGrid({ countries, counts }: { countries: Country[]; counts: Record<string, number> }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
      {countries.map((c) => (
        <Link
          key={c.code}
          href={`/best-crypto-cards/${c.slug}`}
          className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-surface/60 px-4 py-3 transition hover:border-accent/30 hover:bg-surface-2"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-6 w-8 shrink-0 items-center justify-center rounded-md bg-white/[0.06] font-mono text-[10px] font-semibold text-zinc-300">
              {c.code}
            </span>
            <span className="truncate text-sm font-medium text-zinc-200 group-hover:text-white">{c.name}</span>
          </span>
          <span className="shrink-0 font-mono text-xs text-zinc-500">{counts[c.code] ?? 0}</span>
        </Link>
      ))}
    </div>
  );
}
