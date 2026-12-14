import Link from 'next/link';
import type { CryptoCard } from '@/lib/types';
import type { AvailabilityLevel } from '@/lib/availability';
import { custodyLabel, feeShort, fxLabel, kycLabel } from '@/lib/derive';
import { AvailabilityBadge, PickBadge, StatusBadge } from './Badges';
import { GetCardButton } from './GetCardButton';
import { IssuerLogo } from './IssuerLogo';
import { CompareToggle } from '../compare/CompareToggle';

export function CardRow({ card, availability }: { card: CryptoCard; availability?: { level: AvailabilityLevel; country: string } }) {
  return (
    <div className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-3 rounded-2xl border border-line bg-surface/70 p-4 transition hover:border-line-strong hover:bg-surface-2/80 md:grid-cols-[minmax(0,2.2fr)_repeat(4,minmax(0,1fr))_auto]">
      <div className="col-span-2 flex min-w-0 items-center gap-3 md:col-span-1">
        <IssuerLogo src={card.logo} name={card.issuer} className="size-10" />
        <div className="min-w-0">
          <Link href={`/cards/${card.id}`} className="block truncate font-semibold text-white after:absolute after:inset-0 decoration-white/30 underline-offset-4 hover:underline">
            {card.name}
          </Link>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
            <span>
              {card.type} · {card.network}
            </span>
            {card.editorsPick && <PickBadge label={card.editorsPick.label} />}
            <StatusBadge card={card} />
          </div>
          {availability && <AvailabilityBadge level={availability.level} country={availability.country} className="mt-1" />}
        </div>
      </div>
      <dl className="col-span-3 grid grid-cols-4 gap-3 md:col-span-4 md:contents">
        <div>
          <dt className="text-[10.5px] uppercase tracking-wider text-muted md:hidden">Cashback</dt>
          <dd className="font-mono text-sm font-semibold text-accent">{card.cashbackMax ? `${card.cashbackMax}%` : '—'}</dd>
        </div>
        <div>
          <dt className="text-[10.5px] uppercase tracking-wider text-muted md:hidden">Fee</dt>
          <dd className="font-mono text-sm text-white">{feeShort(card)}</dd>
        </div>
        <div>
          <dt className="text-[10.5px] uppercase tracking-wider text-muted md:hidden">FX</dt>
          <dd className="font-mono text-sm text-white">{fxLabel(card)}</dd>
        </div>
        <div>
          <dt className="text-[10.5px] uppercase tracking-wider text-muted md:hidden">Custody</dt>
          <dd className="truncate text-sm text-zinc-300">
            {custodyLabel(card)}
            <span className="block truncate text-xs text-muted">{kycLabel(card)}</span>
          </dd>
        </div>
      </dl>
      <div className="relative z-10 col-span-3 flex items-center gap-2 md:col-span-1">
        <GetCardButton cardId={card.id} cardName={card.name} placement="list" size="sm" className="flex-1 md:flex-none" />
        <CompareToggle id={card.id} name={card.name} className="size-9" />
      </div>
    </div>
  );
}
