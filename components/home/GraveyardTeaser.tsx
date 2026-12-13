import Link from 'next/link';
import { ArrowRight, TriangleAlert } from 'lucide-react';
import type { GraveyardEntry } from '@/lib/types';
import { formatDate } from '@/lib/format';

export function GraveyardTeaser({ entries, closing }: { entries: GraveyardEntry[]; closing: GraveyardEntry[] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="flex flex-col justify-between rounded-2xl border border-bad/20 bg-linear-to-br from-bad/[0.07] to-surface/60 p-6">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-bad">
            <TriangleAlert className="size-4" aria-hidden="true" /> {closing.length > 0 ? 'Closing soon' : 'Before you top up'}
          </p>
          {closing.length > 0 ? (
            <ul className="mt-5 space-y-4">
              {closing.map((g) => (
                <li key={g.name}>
                  <p className="font-semibold text-white">
                    {g.name} <span className="font-normal text-bad">· ends {formatDate(g.date, 'short')}</span>
                  </p>
                  <p className="mt-1 text-sm leading-6 text-zinc-400">{g.reason}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm leading-6 text-zinc-400">
              Crypto card programmes close far more often than bank cards, sometimes with only days of notice. Keep only what you plan to
              spend on a custodial card, and check whether its issuer has a history of shutting programmes down.
            </p>
          )}
        </div>
        <Link href="/graveyard" className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-white decoration-white/30 underline-offset-4 hover:underline">
          See every closed card <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface/60">
        {entries.map((g) => (
          <li key={g.name} className="flex items-start justify-between gap-4 px-5 py-4">
            <div className="min-w-0">
              <p className="font-medium text-white">{g.name}</p>
              <p className="mt-0.5 line-clamp-1 text-sm text-zinc-500">{g.reason}</p>
            </div>
            <span className="shrink-0 font-mono text-xs text-zinc-500">{formatDate(g.date, 'short')}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
