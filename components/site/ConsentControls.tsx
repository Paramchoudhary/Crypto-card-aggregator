'use client';

import { useEffect, useState } from 'react';
import { readConsent, saveConsent, type ConsentChoice } from '@/lib/consent';
import { cn } from '@/lib/cn';

export function ConsentControls() {
  const [choice, setChoice] = useState<ConsentChoice | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setChoice(readConsent());
    setReady(true);
  }, []);

  const choose = (value: ConsentChoice) => {
    saveConsent(value);
    setChoice(value);
  };

  return (
    <div className="rounded-2xl border border-line bg-surface/60 p-5">
      <p className="text-sm font-medium text-white">Analytics</p>
      <p className="mt-1 text-sm text-muted" aria-live="polite">
        {!ready
          ? 'Loading your choice…'
          : choice === 'granted'
            ? 'Allowed. Thanks, it helps us see which pages are useful.'
            : choice === 'denied'
              ? 'Blocked on this device. Takes full effect from your next page load.'
              : 'No choice yet. Outside the EEA, UK and Switzerland, analytics are on by default.'}
      </p>
      <div className="mt-4 flex gap-2">
        {(['granted', 'denied'] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => choose(value)}
            aria-pressed={choice === value}
            className={cn(
              'h-9 rounded-xl px-4 text-sm font-medium transition',
              choice === value ? 'bg-accent text-accent-ink' : 'text-zinc-300 ring-1 ring-inset ring-white/10 hover:bg-white/[0.06]',
            )}
          >
            {value === 'granted' ? 'Allow' : 'Block'}
          </button>
        ))}
      </div>
    </div>
  );
}
