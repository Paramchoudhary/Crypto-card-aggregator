'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ChevronDown, Info, MapPin, Trophy } from 'lucide-react';
import type { CryptoCard } from '@/lib/types';
import { countries, spendCurrencies } from '@/lib/data/countries';
import { formatDate, formatMoney, formatPct, niceRound } from '@/lib/format';
import { fromUsd, type RatesSnapshot } from '@/lib/fx';
import { track } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { CardArt } from '@/components/cards/CardArt';
import { AvailabilityBadge } from '@/components/cards/Badges';
import { GetCardButton } from '@/components/cards/GetCardButton';
import { IssuerLogo } from '@/components/cards/IssuerLogo';
import { useCalcState, type RankedRow } from './useCalcState';

function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-2.5">
      <span>
        <span className="block text-sm font-medium text-zinc-200">{label}</span>
        {hint && <span className="mt-0.5 block text-xs leading-5 text-muted">{hint}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="h-6 w-11 rounded-full bg-white/10 ring-1 ring-inset ring-white/10 transition peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent" />
        <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition peer-checked:translate-x-5 peer-checked:bg-accent-ink" />
      </span>
    </label>
  );
}

function ResultNotes({ row }: { row: RankedRow }) {
  const notes: string[] = [];
  if (row.capped) notes.push('Hits the monthly cap');
  if (row.fxApplied) notes.push(`${formatPct(row.fxPct)} FX fee`);
  if (row.spendFeePct > 0) notes.push(`${formatPct(row.spendFeePct)} fee on every purchase`);
  if (row.feeWaived) notes.push('Fee waived at this spend');
  if (row.plan.requires) notes.push(row.plan.requires);
  if (notes.length === 0) return null;
  return <span className="text-xs text-muted">{notes.join(' · ')}</span>;
}

export function Calculator({ cards, rates }: { cards: CryptoCard[]; rates: RatesSnapshot }) {
  const calc = useCalcState(cards, rates.rates, { syncUrl: true });
  const { state, update, setCurrency, country, ranked, unavailable, unmodelled, filtered, money } = calc;
  const fmt = (usd: number) => formatMoney(money(usd), state.currency, 0);
  const best = ranked[0];
  const runs = useRef(0);

  useEffect(() => {
    if (!calc.ready) return;
    const t = setTimeout(() => {
      runs.current++;
      track('calculator_run', { currency: state.currency, country: state.country || 'none', top_card: best?.card.id ?? 'none', run: runs.current });
    }, 1200);
    return () => clearTimeout(t);
  }, [calc.ready, state.amount, state.currency, state.country, best?.card.id]);

  const maxLocal = niceRound(fromUsd(15000, state.currency, rates.rates));
  const stepLocal = Math.max(1, niceRound(maxLocal / 300));
  const presets = [500, 1000, 2500, 5000].map((usd) => niceRound(fromUsd(usd, state.currency, rates.rates)));

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
      <aside className="rounded-2xl border border-line bg-surface/80 p-5 lg:sticky lg:top-24">
        <h2 className="text-sm font-semibold text-white">Your spending</h2>
        <label htmlFor="calc-amount" className="mt-4 block text-xs font-medium uppercase tracking-wider text-muted">
          Monthly card spend
        </label>
        <div className="mt-2 flex overflow-hidden rounded-xl border border-line bg-white/[0.03] focus-within:border-accent/50">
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
            id="calc-amount"
            type="number"
            inputMode="decimal"
            min={0}
            value={state.amount || ''}
            onChange={(e) => update({ amount: Math.max(0, Number(e.target.value) || 0) })}
            className="h-12 w-full min-w-0 bg-transparent px-3 font-mono text-lg font-semibold tabular-nums text-white focus:outline-none"
          />
        </div>
        <input
          type="range"
          min={0}
          max={maxLocal}
          step={stepLocal}
          value={Math.min(state.amount, maxLocal)}
          onChange={(e) => update({ amount: Number(e.target.value) })}
          className="mt-4 w-full"
          aria-label="Monthly spend slider"
        />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => update({ amount: p })}
              className={cn(
                'rounded-lg px-2.5 py-1 font-mono text-xs ring-1 ring-inset transition',
                state.amount === p ? 'bg-accent text-accent-ink ring-accent' : 'text-zinc-300 ring-white/10 hover:bg-white/[0.06]',
              )}
            >
              {formatMoney(p, state.currency, 0)}
            </button>
          ))}
        </div>

        <label htmlFor="calc-country" className="mt-6 block text-xs font-medium uppercase tracking-wider text-muted">
          Where you live
        </label>
        <div className="relative mt-2">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
          <select
            id="calc-country"
            value={state.country}
            onChange={(e) => update({ country: e.target.value })}
            className="h-11 w-full appearance-none rounded-xl border border-line bg-white/[0.03] pl-9 pr-8 text-sm text-white focus:border-accent/50 focus:outline-none"
          >
            <option value="">Any country</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
        </div>

        <div className="mt-5 divide-y divide-line border-t border-line">
          <Switch
            checked={state.includePaid}
            onChange={(v) => update({ includePaid: v })}
            label="Include paid plans"
            hint="Annual and monthly fees are subtracted from what you earn."
          />
          <Switch
            checked={state.includeLockups}
            onChange={(v) => update({ includeLockups: v })}
            label="Allow staking, balance or VIP requirements"
            hint="Plans that need you to lock a token, keep a minimum balance or reach an exchange VIP level."
          />
          <Switch
            checked={state.includeInvite}
            onChange={(v) => update({ includeInvite: v })}
            label="Include invite or referral-based plans"
            hint="Plans that need an access code or a number of referrals each month."
          />
        </div>
        <p className="mt-4 text-xs leading-5 text-muted">
          Exchange rates {rates.live ? 'updated' : 'as of'} {formatDate(rates.updated, 'short')}. Estimates use each card&apos;s
          everyday rate; category bonuses and sign-up offers are not included.
        </p>
      </aside>

      <div className="min-w-0 space-y-5">
        {best ? (
          <div className="relative overflow-hidden rounded-2xl border border-accent/25 bg-linear-to-br from-accent/[0.09] via-surface to-surface p-5 sm:p-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="w-full max-w-[220px] shrink-0">
                <CardArt card={best.card} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
                  <Trophy className="size-3.5" aria-hidden="true" /> Best for you
                </p>
                <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
                  {best.card.name}
                  {best.card.rewards && best.card.rewards.plans.length > 1 && (
                    <span className="ml-2 align-middle text-sm font-medium text-muted">{best.plan.name} plan</span>
                  )}
                </h2>
                <p className="mt-3 font-mono text-4xl font-semibold tracking-tight text-white tabular-nums">
                  {fmt(best.netAnnualUsd)}
                  <span className="ml-1.5 text-base font-normal text-muted">/ year</span>
                </p>
                <p className="mt-1 text-sm text-zinc-400">
                  {Math.round(best.netAnnualUsd) < 0
                    ? `${formatPct(-best.effectiveRatePct)} effective cost${best.card.rewards?.assetType === 'none' ? ' (no rewards)' : ' after rewards'}`
                    : best.card.rewards?.assetType === 'none'
                      ? 'No rewards and no fees at this spend'
                      : Math.round(best.netAnnualUsd) === 0 && best.grossAnnualUsd > 0
                        ? `Rewards in ${best.card.rewards?.asset} cancel out the fees`
                        : `${formatPct(best.effectiveRatePct)} effective return in ${best.card.rewards?.asset}`}
                  {best.level && country ? ' · ' : ''}
                  {best.level && country && <AvailabilityBadge level={best.level} country={country.name} />}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  <span className="rounded-lg bg-white/[0.05] px-2.5 py-1 text-zinc-300">Rewards +{fmt(best.grossAnnualUsd)}</span>
                  {best.fxApplied && <span className="rounded-lg bg-white/[0.05] px-2.5 py-1 text-zinc-300">FX fees −{fmt(best.monthlyFxCostUsd * 12)}</span>}
                  {best.monthlySpendFeeUsd > 0 && (
                    <span className="rounded-lg bg-white/[0.05] px-2.5 py-1 text-zinc-300">Card fees −{fmt(best.monthlySpendFeeUsd * 12)}</span>
                  )}
                  {best.annualFeeUsd > 0 && <span className="rounded-lg bg-white/[0.05] px-2.5 py-1 text-zinc-300">Fee −{fmt(best.annualFeeUsd)}</span>}
                  {best.capped && <span className="rounded-lg bg-warn/10 px-2.5 py-1 text-warn">Monthly cap reached</span>}
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <GetCardButton cardId={best.card.id} cardName={best.card.name} placement="calculator_best" size="lg" />
                  <Link
                    href={`/cards/${best.card.id}`}
                    className="inline-flex h-12 items-center rounded-xl px-5 text-sm font-medium text-zinc-200 ring-1 ring-inset ring-white/10 hover:bg-white/[0.06]"
                  >
                    Full review
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-line p-10 text-center text-sm text-muted">
            No card with verified reward data matches. Try allowing paid plans or another country.
          </div>
        )}

        {ranked.length > 1 && (
          <div className="overflow-hidden rounded-2xl border border-line bg-surface/70">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <h2 className="text-sm font-semibold text-white">Full ranking</h2>
              <span className="text-xs text-muted">Net earnings per year at {formatMoney(state.amount, state.currency, 0)}/month</span>
            </div>
            <ol className="divide-y divide-line">
              {ranked.map((row, i) => (
                <li key={row.card.id} className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3.5 sm:grid-cols-[2rem_minmax(0,1fr)_8rem_auto]">
                  <span className={cn('font-mono text-sm', i < 3 ? 'font-semibold text-accent' : 'text-zinc-500')}>{i + 1}</span>
                  <div className="flex min-w-0 items-center gap-3">
                    <IssuerLogo src={row.card.logo} name={row.card.issuer} className="size-9" />
                    <div className="min-w-0">
                      <Link href={`/cards/${row.card.id}`} className="block truncate text-sm font-medium text-white decoration-white/30 underline-offset-4 hover:underline">
                        {row.card.name}
                        {row.card.rewards && row.card.rewards.plans.length > 1 && <span className="text-muted"> · {row.plan.name}</span>}
                      </Link>
                      <div className="flex flex-wrap items-center gap-x-2">
                        {row.level && country && row.level === 'likely' && <AvailabilityBadge level="likely" />}
                        <ResultNotes row={row} />
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={cn('font-mono text-sm font-semibold tabular-nums', row.netAnnualUsd >= 0 ? 'text-white' : 'text-bad')}>
                      {fmt(row.netAnnualUsd)}
                    </div>
                    <div className="font-mono text-xs text-muted">{formatPct(row.effectiveRatePct)}</div>
                  </div>
                  <div className="col-span-3 sm:col-span-1">
                    <GetCardButton cardId={row.card.id} cardName={row.card.name} placement="calculator_list" size="sm" variant={i === 0 ? 'primary' : 'secondary'} className="w-full sm:w-auto" />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="flex gap-3 rounded-2xl border border-line bg-surface/50 p-4 text-sm text-zinc-400">
          <Info className="mt-0.5 size-4 shrink-0 text-zinc-500" aria-hidden="true" />
          <div className="space-y-2">
            <p>
              Net earnings = rewards (after spend bands and monthly caps) − FX fees (when you spend in a currency the card doesn&apos;t
              hold) − fees charged on every purchase or top-up − annual fee. Token rewards are valued at the time they are paid and can
              rise or fall. Fixed per-transaction fees are not included.
            </p>
            {unavailable > 0 && country && (
              <p>
                {unavailable} cards are hidden because they are not available in {country.name}.
              </p>
            )}
            {filtered > 0 && (
              <p>
                {filtered} {filtered === 1 ? 'card is' : 'cards are'} hidden by your plan filters (paid, staking, VIP or invite
                requirements).
              </p>
            )}
            {unmodelled.length > 0 && (
              <p>
                Not ranked (reward rules not published):{' '}
                {unmodelled.map((c, i) => (
                  <span key={c.id}>
                    <Link href={`/cards/${c.id}`} className="text-zinc-300 underline decoration-white/20 underline-offset-2 hover:text-white">
                      {c.name}
                    </Link>
                    {i < unmodelled.length - 1 ? ', ' : ''}
                  </span>
                ))}
                .
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
