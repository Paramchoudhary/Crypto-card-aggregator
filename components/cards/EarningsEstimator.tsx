'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, Lock, Users } from 'lucide-react';
import type { CryptoCard } from '@/lib/types';
import { spendCurrencies } from '@/lib/data/countries';
import { evaluatePlan } from '@/lib/rewards';
import { describeBands, planScope } from '@/lib/derive';
import { formatMoney, formatPct, niceRound } from '@/lib/format';
import { fromUsd, toUsd, type Rates } from '@/lib/fx';
import { cn } from '@/lib/cn';

export function EarningsEstimator({ card, rates }: { card: CryptoCard; rates: Rates }) {
  const [currency, setCurrency] = useState('USD');
  const [amount, setAmount] = useState(1500);
  const spendUsd = toUsd(amount, currency, rates);
  const money = (usd: number) => formatMoney(fromUsd(usd, currency, rates), currency, 0);

  const rows = useMemo(() => {
    if (!card.rewards) return [];
    return card.rewards.plans
      .map((plan) => {
        const result = evaluatePlan(card, plan, {
          monthlySpendUsd: spendUsd,
          spendCurrency: currency,
          includePaidPlans: true,
          includeLockups: true,
          includeInvite: true,
        });
        const locked = plan.minMonthlySpendUsd != null && spendUsd < plan.minMonthlySpendUsd;
        return { plan, result, locked };
      })
      .sort((a, b) => Number(a.locked) - Number(b.locked) || b.result.netAnnualUsd - a.result.netAnnualUsd);
  }, [card, spendUsd, currency]);

  const best = rows.find((r) => !r.locked && !r.plan.onlyIn && !r.plan.requiresLockup && !r.plan.invite) ?? rows.find((r) => !r.locked);
  const maxLocal = niceRound(fromUsd(15000, currency, rates));
  const noRewards = card.rewards?.assetType === 'none';

  const changeCurrency = (next: string) => {
    setAmount(niceRound(fromUsd(toUsd(amount, currency, rates), next, rates)));
    setCurrency(next);
  };

  if (!card.rewards) {
    return (
      <p className="rounded-2xl border border-dashed border-line p-6 text-sm leading-6 text-zinc-400">
        {card.issuer} does not publish a fixed reward rate ({card.rewardSummary.toLowerCase()}), so we can&apos;t estimate earnings for
        this card. Fees still apply: {card.annualFee}; FX {card.fxFee.toLowerCase()}.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface/70">
      <div className="grid gap-4 border-b border-line p-5 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-6">
        <div className="flex overflow-hidden rounded-xl border border-line bg-white/[0.03] focus-within:border-accent/50">
          <label className="relative border-r border-line">
            <span className="sr-only">Spending currency</span>
            <select
              value={currency}
              onChange={(e) => changeCurrency(e.target.value)}
              className="h-11 appearance-none bg-transparent pl-3 pr-8 font-mono text-sm font-semibold text-white focus:outline-none"
            >
              {spendCurrencies.map((c) => (
                <option key={c} value={c} className="bg-surface">
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
          </label>
          <label className="flex items-center">
            <span className="sr-only">Monthly spend</span>
            <input
              type="number"
              inputMode="decimal"
              min={0}
              value={amount || ''}
              onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
              className="h-11 w-32 bg-transparent px-3 font-mono text-base font-semibold tabular-nums text-white focus:outline-none"
            />
            <span className="pr-3 text-xs text-muted" aria-hidden="true">
              /month
            </span>
          </label>
        </div>
        <input
          type="range"
          min={0}
          max={maxLocal}
          step={Math.max(1, niceRound(maxLocal / 300))}
          value={Math.min(amount, maxLocal)}
          onChange={(e) => setAmount(Number(e.target.value))}
          aria-label="Monthly spend slider"
          className="w-full"
        />
      </div>

      {best && (
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line bg-linear-to-r from-accent/[0.07] to-transparent px-5 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted">
              {noRewards ? 'Yearly cost at this spend' : 'Best plan anyone can join, at this spend'}
            </p>
            <p className={cn('mt-1 font-mono text-3xl font-semibold tabular-nums', best.result.netAnnualUsd < 0 ? 'text-bad' : 'text-white')}>
              {money(noRewards ? Math.abs(best.result.netAnnualUsd) : best.result.netAnnualUsd)}
              <span className="ml-1.5 text-sm font-normal text-muted">/ year</span>
            </p>
          </div>
          <p className="text-sm text-zinc-400">
            {best.plan.name} plan ·{' '}
            {best.result.netAnnualUsd < 0
              ? `fees take ${formatPct(-best.result.effectiveRatePct)} of your spend${noRewards ? '' : ' after rewards'}`
              : best.result.netAnnualUsd === 0
                ? 'no net cost or reward'
                : `${formatPct(best.result.effectiveRatePct)} net return`}
          </p>
        </div>
      )}

      <ul className="divide-y divide-line">
        {rows.map(({ plan, result, locked }) => {
          const scope = planScope(plan);
          return (
            <li key={plan.name} className={cn('grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center', locked && 'opacity-55')}>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white">
                  {plan.name}
                  <span className="font-mono text-xs font-normal text-muted">
                    {plan.annualFeeUsd > 0 ? `${formatMoney(plan.annualFeeUsd, 'USD', 0)}/yr` : 'Free'}
                  </span>
                  {plan.requiresLockup && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-warn/10 px-2 py-0.5 text-[11px] font-medium text-warn">
                      <Lock className="size-3" aria-hidden="true" /> Stake, balance or VIP
                    </span>
                  )}
                  {plan.invite && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-400/10 px-2 py-0.5 text-[11px] font-medium text-sky-300">
                      <Users className="size-3" aria-hidden="true" /> Invite or referrals
                    </span>
                  )}
                </p>
                <p className="mt-1 text-sm text-zinc-400">{describeBands(plan)}</p>
                {(plan.requires || scope || plan.note || locked) && (
                  <p className="mt-1 text-xs leading-5 text-muted">
                    {[locked ? `Unlocks at ${formatMoney(plan.minMonthlySpendUsd!, 'USD', 0)}/month of spend` : null, plan.requires, scope, plan.note]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
              </div>
              <div className="flex items-baseline gap-4 sm:flex-col sm:items-end sm:gap-0.5">
                <span className={cn('font-mono text-lg font-semibold tabular-nums', locked ? 'text-zinc-500' : result.netAnnualUsd < 0 ? 'text-bad' : 'text-white')}>
                  {locked ? '—' : money(result.netAnnualUsd)}
                </span>
                {!locked && (
                  <span className="text-xs text-muted">
                    {[
                      result.grossAnnualUsd > 0 && `+${money(result.grossAnnualUsd)} rewards`,
                      result.fxApplied && `−${money(result.monthlyFxCostUsd * 12)} FX`,
                      result.monthlySpendFeeUsd > 0 && `−${money(result.monthlySpendFeeUsd * 12)} fees`,
                      result.annualFeeUsd > 0 && `−${money(result.annualFeeUsd)} plan`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="border-t border-line px-5 py-3 text-xs leading-5 text-muted">
        Net per year after caps, FX fees{card.baseCurrencies.length ? ` (none when you spend in ${card.baseCurrencies.join(', ')})` : ''}, per-purchase
        fees and plan fees. {card.rewards.notes?.join(' ')}
      </p>
    </div>
  );
}
