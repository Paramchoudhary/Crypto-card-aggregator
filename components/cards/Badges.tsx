import { Award, CircleAlert, CircleCheck, CircleDashed, CircleSlash } from 'lucide-react';
import type { ReactNode } from 'react';
import type { CryptoCard } from '@/lib/types';
import type { AvailabilityLevel } from '@/lib/availability';
import { cn } from '@/lib/cn';

const base = 'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium leading-5';

export function PickBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn(base, 'bg-accent/12 text-accent ring-1 ring-inset ring-accent/25', className)}>
      <Award className="size-3" aria-hidden="true" />
      {label}
    </span>
  );
}

export function SponsoredBadge({ className }: { className?: string }) {
  return <span className={cn(base, 'bg-white/8 text-zinc-300 ring-1 ring-inset ring-white/10', className)}>Sponsored</span>;
}

const statusStyles: Record<CryptoCard['status'], { label: string; className: string }> = {
  live: { label: 'Live', className: 'bg-good/10 text-good ring-good/20' },
  invite: { label: 'Invite only', className: 'bg-sky-400/10 text-sky-300 ring-sky-400/20' },
  waitlist: { label: 'Waitlist', className: 'bg-sky-400/10 text-sky-300 ring-sky-400/20' },
  paused: { label: 'Sign-ups paused', className: 'bg-warn/10 text-warn ring-warn/20' },
  closing: { label: 'Closing', className: 'bg-bad/10 text-bad ring-bad/20' },
};

export function StatusBadge({ card, className }: { card: Pick<CryptoCard, 'status' | 'statusNote'>; className?: string }) {
  if (card.status === 'live' && !card.statusNote) return null;
  if (card.status === 'live') {
    return (
      <span title={card.statusNote} className={cn(base, 'bg-warn/10 text-warn ring-1 ring-inset ring-warn/20', className)}>
        <CircleAlert className="size-3" aria-hidden="true" />
        Heads-up
      </span>
    );
  }
  const style = statusStyles[card.status];
  return (
    <span title={card.statusNote} className={cn(base, 'ring-1 ring-inset', style.className, className)}>
      {style.label}
    </span>
  );
}

const availabilityStyles: Record<AvailabilityLevel, { label: string; className: string; Icon: typeof CircleCheck }> = {
  confirmed: { label: 'Available', className: 'text-good', Icon: CircleCheck },
  likely: { label: 'Likely available', className: 'text-warn', Icon: CircleDashed },
  unavailable: { label: 'Not available', className: 'text-zinc-500', Icon: CircleSlash },
};

export function AvailabilityBadge({ level, country, className }: { level: AvailabilityLevel; country?: string; className?: string }) {
  const style = availabilityStyles[level];
  return (
    <span
      className={cn('inline-flex items-center gap-1 text-xs font-medium', style.className, className)}
      title={level === 'likely' ? 'The issuer serves this region but does not list the country explicitly. Confirm in the app.' : undefined}
    >
      <style.Icon className="size-3.5" aria-hidden="true" />
      {style.label}
      {country ? ` in ${country}` : ''}
    </span>
  );
}

export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center rounded-md bg-white/[0.04] px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 ring-1 ring-inset ring-white/[0.06]', className)}>
      {children}
    </span>
  );
}
