'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { CryptoCard } from '@/lib/types';
import { getCountry, spendCurrencies } from '@/lib/data/countries';
import { availabilityIn, type AvailabilityLevel } from '@/lib/availability';
import { rankCards, type CardResult } from '@/lib/rewards';
import { fromUsd, toUsd, type Rates } from '@/lib/fx';
import { useVisitorCountry } from '@/lib/useVisitorCountry';

export interface CalcState {
  amount: number;
  currency: string;
  country: string;
  includePaid: boolean;
  includeLockups: boolean;
  includeInvite: boolean;
}

export const niceRound = (x: number) => {
  if (x <= 0) return 0;
  const magnitude = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1);
  return Math.round(x / magnitude) * magnitude;
};

export interface RankedRow extends CardResult {
  level?: AvailabilityLevel;
}

export function useCalcState(cards: CryptoCard[], rates: Rates, { syncUrl = false }: { syncUrl?: boolean } = {}) {
  const [state, setState] = useState<CalcState>({
    amount: 1500,
    currency: 'USD',
    country: '',
    includePaid: true,
    includeLockups: false,
    includeInvite: false,
  });
  const touched = useRef(false);
  const [ready, setReady] = useState(false);
  const visitorCountry = useVisitorCountry();

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const cur = p.get('cur')?.toUpperCase();
    const spend = Number(p.get('spend'));
    const country = p.get('country')?.toUpperCase();
    if (cur || spend || country) touched.current = true;
    setState((s) => ({
      ...s,
      currency: cur && spendCurrencies.includes(cur) ? cur : s.currency,
      amount: Number.isFinite(spend) && spend > 0 ? spend : s.amount,
      country: country && getCountry(country) ? country : s.country,
      includePaid: p.get('paid') !== '0',
      includeLockups: p.get('lock') === '1',
      includeInvite: p.get('invite') === '1',
    }));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || touched.current || !visitorCountry) return;
    const country = getCountry(visitorCountry);
    if (!country) return;
    const currency = spendCurrencies.includes(country.currency) ? country.currency : 'USD';
    setState((s) => ({ ...s, country: country.code, currency, amount: niceRound(fromUsd(1500, currency, rates)) }));
  }, [ready, visitorCountry, rates]);

  useEffect(() => {
    if (!syncUrl || !ready) return;
    const p = new URLSearchParams();
    p.set('spend', String(state.amount));
    p.set('cur', state.currency);
    if (state.country) p.set('country', state.country);
    if (!state.includePaid) p.set('paid', '0');
    if (state.includeLockups) p.set('lock', '1');
    if (state.includeInvite) p.set('invite', '1');
    window.history.replaceState(null, '', `${window.location.pathname}?${p.toString()}`);
  }, [state, ready, syncUrl]);

  const update = (patch: Partial<CalcState>) => {
    touched.current = true;
    setState((s) => ({ ...s, ...patch }));
  };

  const setCurrency = (currency: string) => {
    touched.current = true;
    setState((s) => ({ ...s, currency, amount: niceRound(fromUsd(toUsd(s.amount, s.currency, rates), currency, rates)) }));
  };

  const country = getCountry(state.country);
  const monthlySpendUsd = toUsd(state.amount, state.currency, rates);

  const { ranked, unavailable, unmodelled, filtered } = useMemo(() => {
    const available: CryptoCard[] = [];
    const levels = new Map<string, AvailabilityLevel>();
    let unavailableCount = 0;
    for (const card of cards) {
      if (country) {
        const level = availabilityIn(card, country);
        if (level === 'unavailable') {
          unavailableCount++;
          continue;
        }
        levels.set(card.id, level);
      }
      available.push(card);
    }
    const rows: RankedRow[] = rankCards(available, {
      monthlySpendUsd,
      spendCurrency: state.currency,
      includePaidPlans: state.includePaid,
      includeLockups: state.includeLockups,
      includeInvite: state.includeInvite,
      country,
    }).map((r) => ({ ...r, level: levels.get(r.card.id) }));
    const modelled = new Set(rows.map((r) => r.card.id));
    return {
      ranked: rows,
      unavailable: unavailableCount,
      unmodelled: available.filter((c) => !c.rewards && c.status !== 'closing'),
      filtered: available.filter((c) => c.rewards && !modelled.has(c.id)).length,
    };
  }, [cards, country, monthlySpendUsd, state.currency, state.includePaid, state.includeLockups, state.includeInvite]);

  const money = (usd: number) => fromUsd(usd, state.currency, rates);

  return { state, update, setCurrency, country, monthlySpendUsd, ranked, unavailable, unmodelled, filtered, money, ready };
}
