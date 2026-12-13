import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { CryptoCard } from '@/lib/types';
import { feeShort } from '@/lib/derive';
import { CardArt } from '@/components/cards/CardArt';

export function PicksRibbon({ picks }: { picks: CryptoCard[] }) {
  return (
    <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      {picks.map((card) => (
        <Link
          key={card.id}
          href={`/cards/${card.id}`}
          className="group w-[17.5rem] shrink-0 snap-start rounded-2xl border border-line bg-surface/70 p-3.5 transition hover:-translate-y-0.5 hover:border-accent/30 hover:bg-surface-2"
        >
          <CardArt card={card} />
          <div className="mt-3.5 flex items-center justify-between gap-2">
            <span className="truncate font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-zinc-400">{card.editorsPick?.label}</span>
            <ArrowUpRight className="size-4 shrink-0 text-zinc-600 transition group-hover:text-accent" aria-hidden="true" />
          </div>
          <p className="mt-1 truncate font-semibold text-white">{card.name}</p>
          <p className="mt-0.5 truncate text-xs text-muted">
            {card.cashbackMax ? `Up to ${card.cashbackMax}% back` : 'No cashback'} · {feeShort(card)} · {card.custody === 'Self-Custody' ? 'Self-custody' : 'Custodial'}
          </p>
        </Link>
      ))}
    </div>
  );
}
