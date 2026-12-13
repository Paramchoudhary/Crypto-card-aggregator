import Link from 'next/link';
import type { CryptoCard } from '@/lib/types';
import type { AvailabilityLevel } from '@/lib/availability';
import { cashbackLabel, featureTags, feeShort, fxLabel } from '@/lib/derive';
import { cn } from '@/lib/cn';
import { CardArt } from './CardArt';
import { AvailabilityBadge, PickBadge, SponsoredBadge, StatusBadge, Tag } from './Badges';
import { GetCardButton } from './GetCardButton';
import { CompareToggle } from '../compare/CompareToggle';

export function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="truncate text-[10.5px] font-medium uppercase tracking-wider text-muted">{label}</dt>
      <dd className={cn('mt-0.5 truncate font-mono text-[15px] font-semibold tabular-nums', highlight ? 'text-accent' : 'text-white')}>{value}</dd>
    </div>
  );
}

interface Props {
  card: CryptoCard;
  availability?: { level: AvailabilityLevel; country: string };
  placement?: string;
  className?: string;
}

export function CardTile({ card, availability, placement = 'tile', className }: Props) {
  const tags = featureTags(card).slice(0, 4);
  return (
    <article
      className={cn(
        'group relative flex flex-col rounded-2xl border border-line bg-surface/70 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:bg-surface-2/80 hover:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)]',
        card.editorsPick && 'border-accent/15',
        className,
      )}
    >
      <Link href={`/cards/${card.id}`} className="block rounded-[14px] focus-visible:outline-offset-4" tabIndex={-1} aria-hidden="true">
        <CardArt card={card} className="transition-transform duration-500 group-hover:scale-[1.015]" />
      </Link>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-semibold tracking-tight text-white">
            <Link href={`/cards/${card.id}`} className="decoration-white/30 underline-offset-4 after:absolute after:inset-0 after:content-[''] hover:underline">
              {card.name}
            </Link>
          </h3>
          <p className="mt-0.5 truncate text-xs text-muted">
            {card.type} · {card.network}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          {card.sponsored && <SponsoredBadge />}
          {card.editorsPick && <PickBadge label={card.editorsPick.label} />}
          <StatusBadge card={card} />
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-line bg-black/25 px-3 py-2.5">
        <Stat label="Cashback" value={card.cashbackMax ? `${card.cashbackMax}%` : '—'} highlight={Boolean(card.cashbackMax)} />
        <Stat label="Annual fee" value={feeShort(card)} />
        <Stat label="FX fee" value={fxLabel(card)} />
      </dl>

      <p className="mt-3 line-clamp-2 min-h-10 text-[13px] leading-5 text-zinc-400" title={cashbackLabel(card)}>
        {card.rewardSummary}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {tags.map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </div>

      {availability && (
        <div className="mt-3">
          <AvailabilityBadge level={availability.level} country={availability.country} />
        </div>
      )}

      <div className="relative z-10 mt-auto flex items-center gap-2 pt-4">
        <GetCardButton cardId={card.id} cardName={card.name} placement={placement} className="flex-1" />
        <Link
          href={`/cards/${card.id}`}
          className="inline-flex h-10 items-center rounded-xl px-3.5 text-sm font-medium text-zinc-300 ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.06] hover:text-white"
        >
          Details
        </Link>
        <CompareToggle id={card.id} name={card.name} />
      </div>
    </article>
  );
}
