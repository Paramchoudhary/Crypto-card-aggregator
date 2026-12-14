'use client';

import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { CryptoCard } from '@/lib/types';
import { spendCurrencies } from '@/lib/data/countries';
import { formatMoney, formatPct } from '@/lib/format';
import type { RatesSnapshot } from '@/lib/fx';
import { cn } from '@/lib/cn';
import { IssuerLogo } from '@/components/cards/IssuerLogo';
import { Flag } from '@/components/site/Flag';
import { useCalcState } from './useCalcState';

export function QuickCalc({ cards, rates }: { cards: CryptoCard[]; rates: RatesSnapshot }) {
  const { state, update, setCurrency, country, ranked, money } = useCalcState(cards, rates.rates);
  const top = ranked.slice(0, 3);
  const params = new URLSearchParams({ spend: String(state.amount), cur: state.currency });
  if (state.country) params.set('country', state.country);

  return (
    <div className="rounded-3xl border border-line-strong bg-surface/80 p-4 shadow-[0_30px_80px_-40px_rgba(0,0,0,1)] backdrop-blur-xl sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-white">What would you earn?</p>
        {country && (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <Flag code={country.code} className="text-sm" />
            {country.name}
          </span>
        )}
      </div>
      <label htmlFor="quick-amount" className="mt-3 block text-xs text-muted">
        I spend about this much per month
      </label>
      <div className="mt-1.5 flex overflow-hidden rounded-xl border border-line bg-white/[0.03] focus-within:border-accent/50">
        <label className="relative border-r border-line">
          <span className="sr-only">Currency</span>
          <select
            value={state.currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="h-12 appearance-none bg-transparent pl-3 pr-8 font-mono text-sm font-semibold text-white focus:outline-none"
          >
            {spendCurrencies.map((c) => (
              <option key={c} value={c} className="bg-surface">
                {c}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
        </label>
        <input
          id="quick-amount"
          type="number"
          inputMode="decimal"
          min={0}
          value={state.amount || ''}
          onChange={(e) => update({ amount: Math.max(0, Number(e.target.value) || 0) })}
          className="h-12 w-full min-w-0 bg-transparent px-3 font-mono text-lg font-semibold tabular-nums text-white focus:outline-none"
        />
      </div>
      <ol className="mt-4 space-y-2">
        {top.map((row, i) => (
          <li key={row.card.id}>
            <Link
              href={`/cards/${row.card.id}`}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 ring-1 ring-inset transition',
                i === 0 ? 'bg-accent/[0.08] ring-accent/25 hover:bg-accent/[0.12]' : 'bg-white/[0.02] ring-white/[0.06] hover:bg-white/[0.05]',
              )}
            >
              <span className={cn('w-4 font-mono text-xs', i === 0 ? 'text-accent' : 'text-zinc-500')}>{i + 1}</span>
              <IssuerLogo src={row.card.logo} name={row.card.issuer} className="size-8 rounded-lg" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-white">{row.card.name}</span>
                <span className="block truncate text-xs text-muted">
                  {formatPct(row.effectiveRatePct)} net · {row.card.rewards?.asset}
                </span>
              </span>
              <span className="text-right font-mono text-sm font-semibold tabular-nums text-white">
                {formatMoney(money(row.netAnnualUsd), state.currency, 0)}
                <span className="block text-[10px] font-normal text-muted">per year</span>
              </span>
            </Link>
          </li>
        ))}
        {top.length === 0 && <li className="rounded-xl bg-white/[0.02] px-3 py-6 text-center text-sm text-muted">Enter your monthly spend</li>}
      </ol>
      <Link
        href={`/calculator?${params.toString()}`}
        className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-accent-ink transition hover:bg-accent-strong"
      >
        See the full ranking
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
