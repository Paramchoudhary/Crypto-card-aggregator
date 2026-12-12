import { spendCurrencies } from '@/lib/data/countries';

/** Units of each currency per 1 USD. */
export type Rates = Record<string, number>;

export interface RatesSnapshot {
  rates: Rates;
  updated: string;
  live: boolean;
}

const FALLBACK: RatesSnapshot = {
  updated: '2026-12-12T00:00:00.000Z',
  live: false,
  rates: {
    USD: 1, EUR: 0.9265, GBP: 0.7739, INR: 92.57, CAD: 1.437, AUD: 1.533, CHF: 0.8622, AED: 3.672,
    SGD: 1.297, BRL: 5.757, MXN: 19.88, ARS: 1629, COP: 3506, NGN: 1384, ZAR: 17.46, KES: 130,
    PHP: 64.1, IDR: 18412, VND: 26086, THB: 33.96, MYR: 4.17, JPY: 161, KRW: 1325, HKD: 7.831,
    TRY: 51.2, PKR: 277, SAR: 3.75, EGP: 54.24, PLN: 4.137, SEK: 10.45, NOK: 9.956, DKK: 6.912,
    CZK: 22.68, HUF: 341, RON: 4.939, NZD: 1.857,
  },
};

export async function getRates(): Promise<RatesSnapshot> {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      next: { revalidate: 60 * 60 * 24 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return FALLBACK;
    const data = (await res.json()) as { result?: string; rates?: Rates; time_last_update_unix?: number };
    if (data.result !== 'success' || !data.rates) return FALLBACK;
    const rates: Rates = { ...FALLBACK.rates };
    for (const code of spendCurrencies) {
      const value = data.rates[code];
      if (typeof value === 'number' && value > 0) rates[code] = value;
    }
    const updated = data.time_last_update_unix
      ? new Date(data.time_last_update_unix * 1000).toISOString()
      : new Date().toISOString();
    return { rates, updated, live: true };
  } catch {
    return FALLBACK;
  }
}

export const toUsd = (amount: number, currency: string, rates: Rates) => amount / (rates[currency] ?? 1);
export const fromUsd = (amountUsd: number, currency: string, rates: Rates) => amountUsd * (rates[currency] ?? 1);
