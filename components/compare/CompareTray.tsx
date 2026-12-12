'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, X } from 'lucide-react';
import { MAX_COMPARE, useCompare } from './CompareProvider';
import { cn } from '@/lib/cn';

export function CompareTray() {
  const { ids, cards, remove, clear } = useCompare();
  const pathname = usePathname();
  const visible = ids.length > 0 && !pathname.startsWith('/compare');

  return (
    <div
      aria-live="polite"
      className={cn(
        'fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 transition-all duration-300',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0',
      )}
    >
      <div className="flex w-full max-w-xl items-center gap-3 rounded-2xl border border-line-strong bg-surface-2/90 p-2 pl-3 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)] backdrop-blur-xl">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="flex -space-x-2">
            {ids.map((id) => {
              const card = cards.get(id);
              if (!card) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => remove(id)}
                  className="group relative size-9 shrink-0 overflow-hidden rounded-full bg-white ring-2 ring-surface-2 transition hover:z-10"
                  title={`Remove ${card.name}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={card.logo} alt={card.name} width={36} height={36} className="size-full object-cover" />
                  <span className="absolute inset-0 hidden items-center justify-center bg-black/70 group-hover:flex">
                    <X className="size-4 text-white" aria-hidden="true" />
                  </span>
                </button>
              );
            })}
            {Array.from({ length: MAX_COMPARE - ids.length }).map((_, i) => (
              <span key={i} className="size-9 shrink-0 rounded-full border border-dashed border-white/15 bg-white/[0.02] ring-2 ring-surface-2" />
            ))}
          </div>
          <div className="hidden min-w-0 text-sm sm:block">
            <div className="font-medium text-white">
              {ids.length} of {MAX_COMPARE} selected
            </div>
            <button type="button" onClick={clear} className="text-xs text-muted hover:text-white">
              Clear all
            </button>
          </div>
        </div>
        <Link
          href={`/compare?cards=${ids.join(',')}`}
          className={cn(
            'inline-flex h-11 shrink-0 items-center gap-2 rounded-xl px-5 text-sm font-semibold transition',
            ids.length >= 2 ? 'bg-accent text-accent-ink hover:bg-accent-strong' : 'bg-white/[0.06] text-zinc-400',
          )}
        >
          {ids.length >= 2 ? 'Compare now' : 'Add one more'}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
