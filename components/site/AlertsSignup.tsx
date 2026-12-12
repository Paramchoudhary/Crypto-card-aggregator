'use client';

import { useState, type FormEvent } from 'react';
import { BellRing, Check, Rss } from 'lucide-react';
import { track } from '@/lib/analytics';

export function AlertsSignup({ endpoint, closedCount }: { endpoint: string; closedCount: number }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!endpoint) return;
    setStatus('sending');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email, source: 'cryptoagg.io' }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('done');
      track('newsletter_signup', { method: 'email' });
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line-strong bg-linear-to-br from-surface-2 via-surface to-[#141a06] p-8 sm:p-10">
      <div aria-hidden="true" className="absolute -right-24 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,rgba(209,248,102,0.18),transparent)]" />
      <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="max-w-xl">
          <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-accent/15 text-accent ring-1 ring-inset ring-accent/25">
            <BellRing className="size-5" aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Get warned before your card changes</h2>
          <p className="mt-3 text-[15px] leading-7 text-zinc-400">
            Cashback cuts, new fees and shutdowns, in one short monthly email. We track {closedCount} card programmes that closed or
            paused, and several stopped working with only days of notice.
          </p>
        </div>
        {endpoint ? (
          status === 'done' ? (
            <p className="inline-flex items-center gap-2 rounded-xl bg-good/10 px-4 py-3 text-sm font-medium text-good">
              <Check className="size-4" aria-hidden="true" /> You&apos;re in. Watch your inbox.
            </p>
          ) : (
            <form onSubmit={submit} className="flex w-full flex-col gap-2 sm:flex-row lg:w-[26rem]">
              <label htmlFor="alerts-email" className="sr-only">
                Email address
              </label>
              <input
                id="alerts-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-black/30 px-4 text-sm text-white placeholder:text-zinc-500 focus:border-accent/50 focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === 'sending'}
                className="h-12 shrink-0 rounded-xl bg-accent px-6 text-sm font-semibold text-accent-ink transition hover:bg-accent-strong disabled:opacity-60"
              >
                {status === 'sending' ? 'Joining…' : 'Get alerts'}
              </button>
              {status === 'error' && <p className="text-xs text-bad sm:basis-full">Something went wrong. Please try again.</p>}
            </form>
          )
        ) : (
          <div className="flex flex-wrap gap-2">
            <a
              href="/updates/feed.xml"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-accent px-6 text-sm font-semibold text-accent-ink transition hover:bg-accent-strong"
            >
              <Rss className="size-4" aria-hidden="true" />
              Subscribe via RSS
            </a>
            <a
              href="/updates"
              className="inline-flex h-12 items-center rounded-xl px-6 text-sm font-medium text-zinc-200 ring-1 ring-inset ring-white/10 hover:bg-white/[0.06]"
            >
              See latest changes
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
