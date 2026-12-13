import type { CryptoCard } from '@/lib/types';
import { cn } from '@/lib/cn';
import { NetworkMark } from './NetworkMark';

type ArtCard = Pick<CryptoCard, 'name' | 'issuer' | 'logo' | 'network' | 'type' | 'cardGradient' | 'darkText' | 'metal' | 'virtualOnly'>;

function Chip() {
  return (
    <div
      aria-hidden="true"
      className="relative aspect-[4/3] w-[13cqw] overflow-hidden rounded-[2cqw] bg-linear-to-br from-[#f6e7b0] via-[#d4b46a] to-[#a8873f] shadow-sm ring-1 ring-inset ring-[#8a6d2f]/50"
    >
      <svg viewBox="0 0 48 36" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <path
          d="M0 12.5h13.5m21 0H48M0 23.5h13.5m21 0H48M13.5 0v36m21-36v36M13.5 12.5c4-3 17-3 21 0M13.5 23.5c4 3 17 3 21 0"
          fill="none"
          stroke="#7a5f28"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

function Contactless({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M8.5 8.5a5 5 0 0 1 0 7" />
      <path d="M12 6a8.5 8.5 0 0 1 0 12" />
      <path d="M15.5 3.5a12 12 0 0 1 0 17" />
    </svg>
  );
}

export function CardArt({ card, className, label = true }: { card: ArtCard; className?: string; label?: boolean }) {
  const dark = card.darkText;
  return (
    <div
      className={cn(
        '@container relative isolate aspect-[1.586/1] w-full select-none overflow-hidden rounded-[4.5%/7.14%] bg-linear-to-br shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] ring-1 ring-inset ring-white/15',
        card.cardGradient,
        dark ? 'text-black/85' : 'text-white',
        className,
      )}
    >
      <div className="pointer-events-none absolute -left-[30%] -top-[60%] h-[150%] w-[95%] rounded-full bg-white/12 blur-2xl" />
      <div className="card-sheen pointer-events-none absolute inset-0 opacity-70 mix-blend-overlay" />
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.09]" viewBox="0 0 400 252" preserveAspectRatio="none" aria-hidden="true">
        {[60, 100, 140, 180, 220].map((r) => (
          <circle key={r} cx="400" cy="252" r={r * 1.4} fill="none" stroke="currentColor" strokeWidth="1" />
        ))}
      </svg>
      {card.metal && (
        <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.025)_0px,rgba(255,255,255,0.025)_1px,transparent_1px,transparent_3px)]" />
      )}
      <div className="relative flex h-full flex-col justify-between p-[6.5cqw]">
        <div className="flex items-start justify-between gap-[3cqw]">
          <div className="flex min-w-0 items-center gap-[2.6cqw]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={card.logo}
              alt=""
              width={40}
              height={40}
              loading="lazy"
              decoding="async"
              className="size-[9.5cqw] shrink-0 rounded-[2.4cqw] bg-white/90 object-cover shadow-md ring-1 ring-black/10"
            />
            {label && (
              <span className="truncate text-[5.4cqw] font-semibold leading-tight tracking-tight drop-shadow-sm">{card.issuer}</span>
            )}
          </div>
          <Contactless className="size-[7cqw] shrink-0 opacity-80" />
        </div>
        <Chip />
        <div className="flex items-end justify-between gap-[3cqw]">
          <div className="min-w-0">
            <div className="font-mono text-[3.6cqw] tracking-[0.28em] opacity-75">•••• 2026</div>
            <div className="mt-[1cqw] truncate text-[3.3cqw] font-medium uppercase tracking-[0.18em] opacity-70">
              {card.type}
              {card.metal ? ' · Metal' : card.virtualOnly ? ' · Virtual' : ''}
            </div>
          </div>
          <NetworkMark network={card.network} dark={false} className="shrink-0 text-[7.5cqw]" />
        </div>
      </div>
    </div>
  );
}
