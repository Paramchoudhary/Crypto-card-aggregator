'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Check, Link2, Plus, X } from 'lucide-react';
import type { CryptoCard } from '@/lib/types';
import { canonicalPairSlug, popularPairs } from '@/lib/compare';
import { track } from '@/lib/analytics';
import { IssuerLogo } from '@/components/cards/IssuerLogo';
import { MAX_COMPARE, useCompare } from './CompareProvider';
import { CompareTable } from './CompareTable';

const popular = new Set(popularPairs.map(([a, b]) => canonicalPairSlug(a, b)));

export function CompareClient({ cards }: { cards: CryptoCard[] }) {
  const searchParams = useSearchParams();
  const { ids, set, remove } = useCompare();
  const [synced, setSynced] = useState(false);
  const [copied, setCopied] = useState(false);
  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const options = useMemo(() => [...cards].sort((a, b) => a.name.localeCompare(b.name)), [cards]);

  useEffect(() => {
    const fromUrl = (searchParams.get('cards') ?? '').split(',').filter((id) => byId.has(id));
    if (fromUrl.length) set(fromUrl);
    setSynced(true);
    // Only the URL the page was opened with seeds the selection; afterwards the URL mirrors it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!synced) return;
    const url = ids.length ? `/compare?cards=${ids.join(',')}` : '/compare';
    if (`${window.location.pathname}${window.location.search}` !== url) window.history.replaceState(null, '', url);
  }, [ids, synced]);

  const selected = ids.map((id) => byId.get(id)).filter((c): c is CryptoCard => Boolean(c));
  const pairSlug = selected.length === 2 ? canonicalPairSlug(selected[0].id, selected[1].id) : null;

  const add = (id: string) => {
    if (!id) return;
    set([...ids, id]);
    track('compare_add', { card_id: id, count: ids.length + 1, source: 'compare_page' });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard can be blocked; the URL is still in the address bar
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" aria-label="Cards being compared">
        {selected.map((card) => (
          <span key={card.id} className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface-2 py-1 pl-1 pr-1.5 text-sm text-white">
            <IssuerLogo src={card.logo} name={card.issuer} className="size-7 rounded-full" />
            {card.name}
            <button
              type="button"
              onClick={() => remove(card.id)}
              className="grid size-6 place-items-center rounded-full text-zinc-400 transition hover:bg-white/10 hover:text-white"
              aria-label={`Remove ${card.name}`}
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </span>
        ))}
        {selected.length < MAX_COMPARE && (
          <label className="relative inline-flex h-9 items-center gap-2 rounded-full border border-dashed border-white/20 pl-3 pr-4 text-sm text-zinc-300 transition focus-within:border-accent hover:border-white/40">
            <Plus className="size-4" aria-hidden="true" />
            <span>{selected.length ? 'Add another card' : 'Pick a card'}</span>
            <select
              value=""
              onChange={(e) => add(e.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
              aria-label="Add a card to the comparison"
            >
              <option value="">Choose a card</option>
              {options.map((card) => (
                <option key={card.id} value={card.id} disabled={ids.includes(card.id)}>
                  {card.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {selected.length >= 2 && (
          <button
            type="button"
            onClick={copy}
            className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
          >
            {copied ? <Check className="size-4 text-good" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
            {copied ? 'Link copied' : 'Copy link'}
          </button>
        )}
      </div>

      <div className="mt-8">
        {!synced ? (
          <div className="h-96 animate-pulse rounded-2xl border border-line bg-surface/60" />
        ) : selected.length >= 2 ? (
          <>
            <CompareTable cards={selected} placement="compare_page" />
            <p className="mt-3 text-xs text-muted">
              Net per year assumes spending in US dollars, free plans or plans you pay for, and no staking or invite-only tiers. Try your own numbers in the{' '}
              <Link href="/calculator" className="text-zinc-300 underline decoration-white/20 underline-offset-2 hover:text-white">
                calculator
              </Link>
              .
            </p>
            {pairSlug && popular.has(pairSlug) && (
              <Link
                href={`/compare/${pairSlug}`}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
              >
                Read our full {selected[0].name} vs {selected[1].name} breakdown <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 bg-surface/40 px-6 py-14 text-center">
            <p className="text-lg font-semibold text-white">{selected.length ? 'Add one more card to compare' : 'Pick two to four cards'}</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              Use the button above, or tap “Compare” on any card in the{' '}
              <Link href="/cards" className="text-zinc-300 underline decoration-white/20 underline-offset-2 hover:text-white">
                card list
              </Link>
              . Or start with one of the popular match-ups below.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
