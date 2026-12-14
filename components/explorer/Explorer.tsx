'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, LayoutGrid, List, MapPin, Search, SearchX, X } from 'lucide-react';
import type { CryptoCard } from '@/lib/types';
import { countries, getCountry } from '@/lib/data/countries';
import { availabilityIn, type AvailabilityLevel } from '@/lib/availability';
import { hasNoAnnualFee, hasZeroFx, isCreditLike, isLowKyc, paysCashback } from '@/lib/derive';
import { DEFAULT_CALC, evaluateCard } from '@/lib/rewards';
import { track } from '@/lib/analytics';
import { useVisitorCountry } from '@/lib/useVisitorCountry';
import { cn } from '@/lib/cn';
import { CardTile } from '@/components/cards/CardTile';
import { CardRow } from '@/components/cards/CardRow';
import { Flag as CountryFlag } from '@/components/site/Flag';

type Flag = 'self' | 'nofee' | 'nofx' | 'cashback' | 'nokyc' | 'credit' | 'metal';

const FLAGS: { id: Flag; label: string; test: (c: CryptoCard) => boolean }[] = [
  { id: 'self', label: 'Self-custody', test: (c) => c.custody === 'Self-Custody' },
  { id: 'nofee', label: 'No annual fee', test: hasNoAnnualFee },
  { id: 'nofx', label: '0% FX fee', test: hasZeroFx },
  { id: 'cashback', label: 'Pays cashback', test: paysCashback },
  { id: 'nokyc', label: 'No / light KYC', test: isLowKyc },
  { id: 'credit', label: 'Credit line', test: isCreditLike },
  { id: 'metal', label: 'Metal card', test: (c) => c.metal },
];

const SORTS = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'value', label: 'Most earned at $1,500/mo' },
  { id: 'cashback', label: 'Highest cashback' },
  { id: 'fx', label: 'Lowest FX fee' },
  { id: 'name', label: 'Name (A–Z)' },
] as const;

type SortKey = (typeof SORTS)[number]['id'];
type Network = '' | 'Visa' | 'Mastercard';

interface State {
  q: string;
  country: string;
  flags: Flag[];
  network: Network;
  sort: SortKey;
  view: 'grid' | 'list';
}

const INITIAL: State = { q: '', country: '', flags: [], network: '', sort: 'recommended', view: 'grid' };

const isFlag = (v: string): v is Flag => FLAGS.some((f) => f.id === v);
const isSort = (v: string | null): v is SortKey => SORTS.some((s) => s.id === v);

function readUrl(): State {
  const p = new URLSearchParams(window.location.search);
  const country = (p.get('country') ?? '').toUpperCase();
  const net = p.get('net');
  return {
    q: p.get('q') ?? '',
    country: getCountry(country) ? country : '',
    flags: (p.get('f') ?? '').split(',').filter(isFlag),
    network: net === 'Visa' || net === 'Mastercard' ? net : '',
    sort: isSort(p.get('sort')) ? (p.get('sort') as SortKey) : 'recommended',
    view: p.get('view') === 'list' ? 'list' : 'grid',
  };
}

function writeUrl(state: State) {
  const p = new URLSearchParams(window.location.search);
  const set = (key: string, value: string) => (value ? p.set(key, value) : p.delete(key));
  set('q', state.q.trim());
  set('country', state.country);
  set('f', state.flags.join(','));
  set('net', state.network);
  set('sort', state.sort === 'recommended' ? '' : state.sort);
  set('view', state.view === 'grid' ? '' : state.view);
  const qs = p.toString();
  window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
}

const STATUS_PENALTY: Record<CryptoCard['status'], number> = { live: 0, invite: 300, waitlist: 600, paused: 800, closing: 2000 };

/** `initialLimit` shows only the first results until the visitor filters, searches or expands the list. */
export function Explorer({ cards, heading, initialLimit }: { cards: CryptoCard[]; heading?: ReactNode; initialLimit?: number }) {
  const [state, setState] = useState<State>(INITIAL);
  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [dismissedSuggestion, setDismissedSuggestion] = useState(false);
  const visitorCountry = useVisitorCountry();
  const barRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setState(readUrl());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) writeUrl(state);
  }, [state, ready]);

  const filterKey = [state.q, state.country, state.flags.join(','), state.network, state.sort].join('|');
  const lastFilterKey = useRef(filterKey);
  useEffect(() => {
    if (lastFilterKey.current === filterKey) return;
    lastFilterKey.current = filterKey;
    const bar = barRef.current;
    const results = resultsRef.current;
    if (!bar || !results) return;
    // When the visitor filters from deep in the list, the shorter result set would otherwise sit above the viewport.
    // The bar may no longer be pinned once the list shrinks, so use where it sits while pinned.
    const pinnedBottom = (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight;
    const top = results.getBoundingClientRect().top;
    if (top < pinnedBottom) window.scrollTo({ top: window.scrollY + top - pinnedBottom - 12, behavior: 'instant' });
  }, [filterKey]);

  const update = (patch: Partial<State>) => setState((s) => ({ ...s, ...patch }));

  const toggleFlag = (flag: Flag) => {
    setState((s) => ({ ...s, flags: s.flags.includes(flag) ? s.flags.filter((f) => f !== flag) : [...s.flags, flag] }));
    track('filter_toggle', { filter: flag });
  };

  const valueAtDefault = useMemo(
    () => new Map(cards.map((c) => [c.id, evaluateCard(c, DEFAULT_CALC)?.netAnnualUsd ?? null])),
    [cards],
  );

  const country = getCountry(state.country);

  const results = useMemo(() => {
    const q = state.q.trim().toLowerCase();
    const flagTests = FLAGS.filter((f) => state.flags.includes(f.id));
    const rows: { card: CryptoCard; level?: AvailabilityLevel }[] = [];
    for (const card of cards) {
      if (q) {
        const haystack = `${card.name} ${card.issuer} ${card.supportedAssets} ${card.network} ${card.type} ${card.regionsText}`.toLowerCase();
        if (!q.split(/\s+/).every((term) => haystack.includes(term))) continue;
      }
      if (state.network && !card.network.includes(state.network)) continue;
      if (!flagTests.every((f) => f.test(card))) continue;
      let level: AvailabilityLevel | undefined;
      if (country) {
        level = availabilityIn(card, country);
        if (level === 'unavailable') continue;
      }
      rows.push({ card, level });
    }

    const score = ({ card, level }: { card: CryptoCard; level?: AvailabilityLevel }) => {
      const pick = card.editorsPick ? 10000 - card.editorsPick.rank * 100 : 0;
      const value = valueAtDefault.get(card.id);
      const merit = value != null ? value : (card.cashbackMax ?? 0) * 25;
      return pick + merit + (level === 'confirmed' ? 150 : 0) - STATUS_PENALTY[card.status];
    };

    const byName = (a: CryptoCard, b: CryptoCard) => a.name.localeCompare(b.name);
    rows.sort((a, b) => {
      switch (state.sort) {
        case 'value':
          return (valueAtDefault.get(b.card.id) ?? -1e9) - (valueAtDefault.get(a.card.id) ?? -1e9) || byName(a.card, b.card);
        case 'cashback':
          return (b.card.cashbackMax ?? 0) - (a.card.cashbackMax ?? 0) || byName(a.card, b.card);
        case 'fx':
          return (a.card.fxFeePct ?? 99) - (b.card.fxFeePct ?? 99) || byName(a.card, b.card);
        case 'name':
          return byName(a.card, b.card);
        default:
          return score(b) - score(a);
      }
    });
    return rows;
  }, [cards, state.q, state.flags, state.network, state.sort, country, valueAtDefault]);

  const activeCount = state.flags.length + (state.q ? 1 : 0) + (state.country ? 1 : 0) + (state.network ? 1 : 0);
  const limited = initialLimit != null && !expanded && activeCount === 0 && results.length > initialLimit;
  const shown = limited ? results.slice(0, initialLimit) : results;
  const suggestion =
    !dismissedSuggestion && !state.country && visitorCountry ? getCountry(visitorCountry) : undefined;

  return (
    <div className="scroll-mt-24">
      {heading}
      <div ref={barRef} className="sticky top-16 z-30 -mx-4 border-y border-line bg-ink/85 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:rounded-2xl sm:border sm:px-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-0 flex-1 basis-full sm:basis-64">
            <span className="sr-only">Search cards</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
            <input
              type="search"
              value={state.q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder="Search cards, issuers or coins…"
              className="h-10 w-full rounded-xl border border-line bg-white/[0.03] pl-9 pr-3 text-sm text-white placeholder:text-zinc-500 focus:border-accent/50 focus:outline-none"
            />
          </label>
          <label className="relative flex-1 sm:flex-none">
            <span className="sr-only">Country</span>
            <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
            <select
              value={state.country}
              onChange={(e) => {
                update({ country: e.target.value });
                if (e.target.value) track('country_select', { country: e.target.value, source: 'explorer' });
              }}
              className="h-10 w-full appearance-none rounded-xl border border-line bg-white/[0.03] pl-9 pr-8 text-sm text-white focus:border-accent/50 focus:outline-none sm:w-48"
            >
              <option value="">All countries</option>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
          </label>
          <label className="relative flex-1 sm:flex-none">
            <span className="sr-only">Sort by</span>
            <select
              value={state.sort}
              onChange={(e) => update({ sort: e.target.value as SortKey })}
              className="h-10 w-full appearance-none rounded-xl border border-line bg-white/[0.03] px-3 pr-8 text-sm text-white focus:border-accent/50 focus:outline-none sm:w-52"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
          </label>
          <div className="hidden rounded-xl border border-line p-0.5 sm:flex" role="group" aria-label="View">
            {(['grid', 'list'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => update({ view: v })}
                aria-pressed={state.view === v}
                className={cn('inline-flex size-9 items-center justify-center rounded-[10px] transition', state.view === v ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-white')}
                title={v === 'grid' ? 'Grid view' : 'List view'}
              >
                {v === 'grid' ? <LayoutGrid className="size-4" /> : <List className="size-4" />}
                <span className="sr-only">{v} view</span>
              </button>
            ))}
          </div>
        </div>
        <div className="no-scrollbar -mx-1 mt-2.5 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5">
          {FLAGS.map((f) => {
            const on = state.flags.includes(f.id);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => toggleFlag(f.id)}
                aria-pressed={on}
                className={cn(
                  'h-8 shrink-0 rounded-full px-3 text-xs font-medium ring-1 ring-inset transition',
                  on ? 'bg-accent text-accent-ink ring-accent' : 'bg-white/[0.03] text-zinc-300 ring-white/10 hover:bg-white/[0.07] hover:text-white',
                )}
              >
                {f.label}
              </button>
            );
          })}
          <span className="mx-1 h-5 w-px shrink-0 bg-line" aria-hidden="true" />
          {(['Visa', 'Mastercard'] as const).map((n) => {
            const on = state.network === n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => update({ network: on ? '' : n })}
                aria-pressed={on}
                className={cn(
                  'h-8 shrink-0 rounded-full px-3 text-xs font-medium ring-1 ring-inset transition',
                  on ? 'bg-accent text-accent-ink ring-accent' : 'bg-white/[0.03] text-zinc-300 ring-white/10 hover:bg-white/[0.07] hover:text-white',
                )}
              >
                {n}
              </button>
            );
          })}
          {activeCount > 0 && (
            <button
              type="button"
              onClick={() => setState({ ...INITIAL, view: state.view })}
              className="ml-1 inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-3 text-xs font-medium text-zinc-400 hover:text-white"
            >
              <X className="size-3.5" aria-hidden="true" />
              Clear ({activeCount})
            </button>
          )}
        </div>
      </div>

      {suggestion && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-accent/20 bg-accent/[0.06] px-4 py-3 text-sm">
          <CountryFlag code={suggestion.code} className="text-lg" />
          <span className="text-zinc-200">Browsing from {suggestion.name}?</span>
          <button
            type="button"
            onClick={() => {
              update({ country: suggestion.code });
              track('country_select', { country: suggestion.code, source: 'suggestion' });
            }}
            className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-ink hover:bg-accent-strong"
          >
            Show cards available in {suggestion.name}
          </button>
          <button type="button" onClick={() => setDismissedSuggestion(true)} className="ml-auto text-zinc-500 hover:text-white" aria-label="Dismiss">
            <X className="size-4" />
          </button>
        </div>
      )}

      <div ref={resultsRef} className="mt-5 flex items-center justify-between text-sm text-muted" aria-live="polite">
        <p>
          Showing <span className="font-medium text-white">{shown.length}</span> of {limited ? results.length : cards.length} cards
          {country ? (
            <>
              {' '}
              available in <span className="font-medium text-white">{country.name}</span>
            </>
          ) : null}
        </p>
        {country && (
          <p className="hidden text-xs md:block">
            <span className="text-good">Available</span> = confirmed by the issuer · <span className="text-warn">Likely</span> = region
            covered, confirm in app
          </p>
        )}
      </div>

      {results.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-16 text-center">
          <SearchX className="size-8 text-zinc-600" aria-hidden="true" />
          <p className="mt-4 font-medium text-white">No cards match these filters</p>
          <p className="mt-1 text-sm text-muted">Try removing a filter or searching for something else.</p>
          <button
            type="button"
            onClick={() => setState({ ...INITIAL, view: state.view })}
            className="mt-5 rounded-xl bg-white/[0.06] px-4 py-2 text-sm font-medium text-white ring-1 ring-inset ring-white/10 hover:bg-white/10"
          >
            Clear all filters
          </button>
        </div>
      ) : state.view === 'grid' ? (
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map(({ card, level }) => (
            <CardTile key={card.id} card={card} availability={level && country ? { level, country: country.name } : undefined} />
          ))}
        </div>
      ) : (
        <div className="mt-4 space-y-2.5">
          <div className="hidden grid-cols-[minmax(0,2.2fr)_repeat(4,minmax(0,1fr))_auto] gap-4 px-4 text-[10.5px] font-medium uppercase tracking-wider text-muted md:grid">
            <span>Card</span>
            <span>Cashback</span>
            <span>Annual fee</span>
            <span>FX fee</span>
            <span>Custody</span>
            <span className="w-[8.5rem]" />
          </div>
          {shown.map(({ card, level }) => (
            <CardRow key={card.id} card={card} availability={level && country ? { level, country: country.name } : undefined} />
          ))}
        </div>
      )}

      {limited && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => {
              setExpanded(true);
              track('explorer_show_all', { count: results.length });
            }}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/[0.06] px-5 text-sm font-semibold text-white ring-1 ring-inset ring-white/10 transition hover:bg-white/[0.1]"
          >
            Show all {results.length} cards
            <ChevronDown className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
