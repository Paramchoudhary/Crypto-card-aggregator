'use client';

import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { trackOutbound } from '@/lib/analytics';
import { hasReferral } from '@/lib/referrals';
import { cn } from '@/lib/cn';

interface Props {
  cardId: string;
  cardName: string;
  placement: string;
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children?: ReactNode;
}

const sizes = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

export function GetCardButton({ cardId, cardName, placement, variant = 'primary', size = 'md', className, children }: Props) {
  return (
    <a
      href={`/go/${cardId}?src=${encodeURIComponent(placement)}`}
      target="_blank"
      rel="sponsored nofollow noopener"
      onClick={() => trackOutbound(cardId, cardName, placement, hasReferral(cardId))}
      className={cn(
        'group/btn relative inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition-all duration-200 active:scale-[0.98]',
        variant === 'primary'
          ? 'bg-accent text-accent-ink shadow-[0_0_0_1px_rgba(209,248,102,0.3),0_8px_24px_-8px_rgba(209,248,102,0.45)] hover:bg-accent-strong hover:shadow-[0_0_0_1px_rgba(209,248,102,0.5),0_10px_30px_-8px_rgba(209,248,102,0.6)]'
          : 'bg-white/[0.06] text-white ring-1 ring-inset ring-white/10 hover:bg-white/[0.1]',
        sizes[size],
        className,
      )}
    >
      {children ?? 'Get card'}
      <ArrowUpRight className="size-4 transition-transform duration-200 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" aria-hidden="true" />
      <span className="sr-only">(opens {cardName} in a new tab)</span>
    </a>
  );
}
