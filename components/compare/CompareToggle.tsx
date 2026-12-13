'use client';

import { Check, Plus } from 'lucide-react';
import { useCompare } from './CompareProvider';
import { cn } from '@/lib/cn';

export function CompareToggle({ id, name, className, withLabel }: { id: string; name: string; className?: string; withLabel?: boolean }) {
  const { has, toggle, isFull } = useCompare();
  const active = has(id);
  const disabled = !active && isFull;
  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      disabled={disabled}
      aria-pressed={active}
      title={disabled ? 'You can compare up to 4 cards' : active ? `Remove ${name} from comparison` : `Add ${name} to comparison`}
      className={cn(
        'relative inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl text-sm font-medium ring-1 ring-inset transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40',
        withLabel ? 'px-3.5' : 'w-10',
        active ? 'bg-accent/15 text-accent ring-accent/40' : 'bg-white/[0.04] text-zinc-300 ring-white/10 hover:bg-white/[0.08] hover:text-white',
        className,
      )}
    >
      {active ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
      {withLabel ? (active ? 'Comparing' : 'Compare') : <span className="sr-only">{active ? `Remove ${name} from compare` : `Add ${name} to compare`}</span>}
    </button>
  );
}
