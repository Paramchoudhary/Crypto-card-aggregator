'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useVisitorCountry } from '@/lib/useVisitorCountry';

const KEY = 'cryptoagg.consent';

export function ConsentBanner({ regions }: { regions: string[] }) {
  const country = useVisitorCountry();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!country || !regions.includes(country)) return;
    try {
      if (!localStorage.getItem(KEY)) setShow(true);
    } catch {
      // storage unavailable: keep analytics denied and stay quiet
    }
  }, [country, regions]);

  const choose = (value: 'granted' | 'denied') => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // ignore
    }
    window.gtag?.('consent', 'update', { analytics_storage: value });
    setShow(false);
  };

  if (!show) return null;

  return (
    <div role="dialog" aria-label="Cookie preferences" className="fixed bottom-4 left-4 z-[60] max-w-sm rounded-2xl border border-line-strong bg-surface-2/95 p-4 shadow-2xl backdrop-blur-xl">
      <p className="text-sm leading-6 text-zinc-300">
        We use analytics cookies to learn which cards people find useful. No ads, and we never sell your data.{' '}
        <Link href="/privacy" className="text-accent hover:underline">
          Privacy
        </Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => choose('granted')} className="h-9 flex-1 rounded-xl bg-accent text-sm font-semibold text-accent-ink hover:bg-accent-strong">
          Accept
        </button>
        <button type="button" onClick={() => choose('denied')} className="h-9 flex-1 rounded-xl text-sm font-medium text-zinc-300 ring-1 ring-inset ring-white/10 hover:bg-white/[0.06]">
          Decline
        </button>
      </div>
    </div>
  );
}
